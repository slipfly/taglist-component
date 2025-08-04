import React from "react";
import './Tag.css';

interface TagProps {
    label: string;
    onClick?: () => void;
    selected?: boolean;
    isHidden?: boolean;
}

export const Tag = React.forwardRef<HTMLDivElement, TagProps>(({ label, onClick, selected, isHidden }, ref) => {
    return (
        <div
            ref={ref}
            onClick={onClick}
            className={`tag ${isHidden ? 'hidden' : ''} ${selected ? 'selected' : ''}`}
        >
            {label}
        </div>
    );
});