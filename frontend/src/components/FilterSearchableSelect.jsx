import { useEffect, useMemo, useRef, useState } from 'react';

export default function FilterSearchableSelect({
  value = 'All',
  onChange,
  options = [],
  allLabel = 'All',
  placeholder = 'Type to search...',
}) {
  const [open, setOpen] = useState(false);
  const [typingQuery, setTypingQuery] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === 'string' ? { value: opt, label: opt } : opt,
      ),
    [options],
  );

  const selectedLabel =
    value === 'All'
      ? allLabel
      : normalizedOptions.find((opt) => opt.value === value)?.label || value;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (event) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target)) {
        setOpen(false);
        setIsTyping(false);
        setTypingQuery('');
      }
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setIsTyping(false);
        setTypingQuery('');
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const filteredOptions = useMemo(() => {
    const q = typingQuery.trim().toLowerCase();
    if (!q) return normalizedOptions;
    return normalizedOptions.filter((opt) =>
      String(opt.label || '').toLowerCase().includes(q),
    );
  }, [normalizedOptions, typingQuery]);

  const selectValue = (nextVal) => {
    onChange(nextVal);
    setOpen(false);
    setIsTyping(false);
    setTypingQuery('');
  };

  return (
    <div className="searchable-select" ref={wrapRef}>
      <div className="searchable-inline-field">
        <input
          ref={inputRef}
          type="text"
          className="auth-input searchable-inline-input"
          value={isTyping ? typingQuery : selectedLabel}
          placeholder={placeholder}
          aria-autocomplete="list"
          aria-expanded={open}
          onFocus={() => {
            setOpen(true);
            setIsTyping(true);
            setTypingQuery('');
          }}
          onClick={() => {
            if (!open) {
              setOpen(true);
              setIsTyping(true);
              setTypingQuery('');
            }
          }}
          onChange={(e) => {
            setOpen(true);
            setIsTyping(true);
            setTypingQuery(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && open) {
              e.preventDefault();
              if (filteredOptions.length > 0) {
                selectValue(filteredOptions[0].value);
              }
            }
          }}
        />
        <button
          type="button"
          className="searchable-inline-chevron"
          tabIndex={-1}
          aria-label="Toggle options"
          onClick={() => {
            if (open) {
              setOpen(false);
              setIsTyping(false);
              setTypingQuery('');
            } else {
              setOpen(true);
              setIsTyping(true);
              setTypingQuery('');
              inputRef.current?.focus();
            }
          }}
        >
          <i className={`bi bi-chevron-${open ? 'up' : 'down'}`} aria-hidden="true"></i>
        </button>
      </div>

      {open && (
        <div className="searchable-select-menu" role="listbox">
          <div className="searchable-select-list">
            {!typingQuery.trim() && (
              <button
                type="button"
                role="option"
                aria-selected={value === 'All'}
                className={`searchable-select-option${value === 'All' ? ' selected' : ''}`}
                onClick={() => selectValue('All')}
              >
                {allLabel}
              </button>
            )}
            {filteredOptions.length === 0 ? (
              <div className="searchable-select-empty">No matches found</div>
            ) : (
              filteredOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={value === opt.value}
                  className={`searchable-select-option${value === opt.value ? ' selected' : ''}`}
                  onClick={() => selectValue(opt.value)}
                >
                  {opt.label}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
