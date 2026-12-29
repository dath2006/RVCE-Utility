import React from "react";
import { Search, X } from "@/lib/icons";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const SearchBar = ({ value, onChange, className = "" }) => {
  return (
    <div
      className={`relative flex w-full min-w-0 items-center ${className}`.trim()}
    >
      <Search className="pointer-events-none absolute left-4 h-6 w-6 text-muted-foreground" />
      <Input
        type="text"
        placeholder="Search files..."
        value={value}
        className="h-14 rounded-[28px] border-0 bg-accent pl-12 pr-14"
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute right-2"
          onClick={() => onChange("")}
          aria-label="Clear search"
        >
          <X className="h-5 w-5" />
        </Button>
      )}
    </div>
  );
};

export default SearchBar;
