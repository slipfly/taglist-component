import React, { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Tag } from '../Tag/Tag';
import './Taglist.css';

interface TagListProps {
    items: string[];
}

const TagList: React.FC<TagListProps> = ({ items }) => {
    const containerRef = useRef < HTMLDivElement > (null);
    const [visibleTags, setVisibleTags] = useState < string[] > (items);
    const [hiddenTags, setHiddenTags] = useState < string[] > ([]);
    const [popupOpen, setPopupOpen] = useState(false);
    const tagWidths = useRef(new Map<string, number>());
    const [hasMeasured, setHasMeasured] = useState(false);
    const [dotsWidth, setDotsWidth] = useState(0);
    const [totalTagsWidth, setTotalTagsWidth] = useState(0);
    const [dotsPosition, setDotsPosition] = useState({
        left: 0,
        top: 0
    });
    const dotsWidthRef = useRef(0);
    const totalTagsWidthRef = useRef(0);
    const dotsPositionRef = useRef({
        left: 0,
        top: 0
    });


    const setTagRef = (label: string) => (el: HTMLDivElement | null) => {
        if (el) {
            const width = el.offsetWidth + 8;            
            tagWidths.current.set(label, width);
        } else {
            return;
        }
    };

    const handleResize = useCallback(() => {
        if (!containerRef.current || dotsWidth === 0) return;
        
        const containerWidth = containerRef.current.offsetWidth;

        if (totalTagsWidth <= containerWidth) {
            setVisibleTags(items);
            setHiddenTags([]);
            return;
        }

        const availableWidth = containerWidth - dotsWidth;
        const visible: string[] = [];
        const hidden: string[] = [];

        let usedWidth = 0;
        for (const label of items) {
            const chipWidth = tagWidths.current.get(label) ?? 0;
            
            if (usedWidth + chipWidth <= availableWidth) {
                visible.push(label);
                usedWidth += chipWidth;
            } else {
                hidden.push(label);
            }
        }

        setVisibleTags(visible);
        setHiddenTags(hidden);
        setDotsPosition({
            left: dotsPositionRef.current.left,
            top: dotsPositionRef.current.top
        });
    }, [dotsWidth, items, totalTagsWidth]);

    const resize = useMemo(() => handleResize, [handleResize]);

    useEffect(() => {
        if (!hasMeasured) {
            setDotsWidth(dotsWidthRef.current);
            setTotalTagsWidth(totalTagsWidthRef.current);
            setHasMeasured(true);
        } else {
            const observer = new ResizeObserver(resize);
            if (containerRef.current) observer.observe(containerRef.current);
            return () => {
                observer.disconnect();
            }
        }
    }, [resize, hasMeasured]);

    const [selected, setSelected] = useState < string | null > (null);

    return (
        <section className='taglist__component'>
            <div ref={containerRef} className='taglist'>
                {!hasMeasured ? (
                    <>
                        {items.map(label => (
                            <Tag
                                key={label}
                                label={label}
                                ref={setTagRef(label)}
                                isHidden={true}
                            />
                        ))}
                        <Tag
                            label="..."
                            ref={el => {
                                if (el) {
                                    dotsWidthRef.current = el.offsetWidth;
                                }
                                let tagsWidth = 0;
                                items.forEach(label => {
                                    tagsWidth += tagWidths.current.get(label) ?? 0;
                                });
                                totalTagsWidthRef.current = tagsWidth;
                            }}
                            isHidden={true}
                        />
                    </>
                ) : (
                    <>
                        {visibleTags.map(label => (
                            <Tag
                                label={label}
                                onClick={() => {
                                    if (selected === null) {
                                        setSelected(label);
                                    } else {
                                        setSelected(null);
                                    }
                                }}
                                selected={selected === label}
                                key={label}
                            />
                        ))}
                        {hiddenTags.length > 0 && (
                                <Tag label="..." onClick={() => setPopupOpen(!popupOpen)}
                                    ref={el => {
                                        if (el) {
                                            dotsPositionRef.current = el.getBoundingClientRect();
                                        }
                                    }} 
                                />
                        )}
                    </>
                )}

            </div>
            {popupOpen && (
                createPortal(
                    <div className='popup' style={{
                        top: `${dotsPosition.top + 50}px`,
                        left: `${dotsPosition.left - 290}px`,
                    }}>
                        {hiddenTags.map(label => (
                            <Tag
                                key={label}
                                label={label}
                                onClick={() => setSelected(label)}
                                selected={selected === label}
                            />
                        ))}
                    </div>,
                    document.body
                )
            )}
            
        </section>
    );
};

export default TagList;
