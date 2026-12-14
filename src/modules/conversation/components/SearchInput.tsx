import { Search } from 'lucide-react';

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

const SearchInput = ({
  value,
  onChange,
  placeholder = 'Tìm kiếm...',
  className = '',
}: SearchInputProps) => {
  const wrapperClass =
    className === '' ? 'search-box' : `search-box ${className}`;

  return (
    <div className={wrapperClass}>
      <Search size={18} className="search-icon" />

      <input
        type="text"
        className="search-field"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
};

export default SearchInput;
