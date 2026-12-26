'use client';

import { useEffect, useState } from 'react';
import { Check, GripVertical, RotateCcw } from 'lucide-react';

// Components
import BoxSettings from '@/components/BoxSettings';
import Select from '@/components/Select';
import Tabs from '@/components/Tabs';

// Hooks
import useLang from '@/hooks/useLang';

// Store
import useLayoutStore from '@/store/useLayoutStore';

// Utils
import { moveBox, orderBoxes } from '@/utils/layout';
import { getFields, getSettings } from '@/utils/settings';

// Styles
import Styles from './styles.module.scss';

// The page's boxes in rows that fill the screen, in the order the user gave them.
// boxes: [{ id, kind, title, content, reviews?, isWide?, isFull? }] in the
// default order; kind: its settings, content: gets their values and the tabs
// for the version; reviews: for the versions to choose from; isWide: twice as
// wide, isFull: a row of its own
const Board = ({ page, boxes }) => {
    const { t } = useLang();
    const orders = useLayoutStore((state) => state.orders);
    const settings = useLayoutStore((state) => state.settings);
    const isEditing = useLayoutStore((state) => state.isEditing);
    const setIsEditing = useLayoutStore((state) => state.setIsEditing);
    const setOrder = useLayoutStore((state) => state.setOrder);
    const setSettings = useLayoutStore((state) => state.setSettings);
    const [draggedId, setDraggedId] = useState(null);
    const [overId, setOverId] = useState(null);
    const order = orderBoxes(
        boxes.map((box) => box.id),
        orders[page]
    );
    const positions = order.map((_, index) => ({
        value: String(index),
        label: String(index + 1),
    }));

    // leaving the page ends editing
    useEffect(() => () => setIsEditing(false), [setIsEditing]);

    const handleDragEnd = () => {
        setDraggedId(null);
        setOverId(null);
    };

    const handleDrop = (e, index) => {
        e.preventDefault();

        if (draggedId) setOrder(page, moveBox(order, draggedId, index));

        handleDragEnd();
    };

    return (
        <>
            {isEditing && (
                <div className={Styles.bar}>
                    <p>{t.layout.hint}</p>
                    <button
                        type="button"
                        className="btn"
                        onClick={() => setOrder(page)}
                        disabled={!orders[page]}
                    >
                        <RotateCcw size={16} aria-hidden="true" />{' '}
                        {t.layout.reset}
                    </button>
                    <button
                        type="button"
                        className="btnPrimary"
                        onClick={() => setIsEditing(false)}
                    >
                        <Check size={16} aria-hidden="true" /> {t.layout.done}
                    </button>
                </div>
            )}

            <div className={Styles.board}>
                {order.map((id, position) => {
                    const box = boxes.find((item) => item.id === id);
                    const saved = settings[`${page}/${id}`];
                    const fields = getFields(box.kind, saved, box.reviews);
                    const values = getSettings(fields, saved);
                    // the version is in sight, as tabs inside the box
                    const { version, ...others } = fields;
                    const names = Object.keys(others);

                    const saveSettings = (next) =>
                        setSettings(`${page}/${id}`, next);

                    const tabs = version?.[1].length > 1 && (
                        <Tabs
                            label={`${t.panel.version}, ${box.title}`}
                            value={values.version}
                            options={version[1].map((value) => ({
                                value,
                                label:
                                    value === 'all' ? t.both.versions : value,
                            }))}
                            onChange={(value) =>
                                saveSettings({ ...values, version: value })
                            }
                        />
                    );

                    return (
                        <div
                            key={id}
                            className={Styles.box}
                            data-wide={box.isWide || undefined}
                            data-full={box.isFull || undefined}
                            data-single={
                                (!isEditing &&
                                    names.length === 1 &&
                                    names[0]) ||
                                undefined
                            }
                            data-editing={isEditing || undefined}
                            data-dragged={draggedId === id || undefined}
                            data-over={
                                (overId === id && draggedId !== id) || undefined
                            }
                            draggable={isEditing}
                            onDragStart={(e) => {
                                // Firefox only drags when there is data
                                e.dataTransfer.setData('text/plain', id);
                                e.dataTransfer.effectAllowed = 'move';
                                setDraggedId(id);
                            }}
                            onDragOver={(e) => {
                                if (!draggedId) return;

                                e.preventDefault();
                                setOverId(id);
                            }}
                            onDrop={(e) => handleDrop(e, position)}
                            onDragEnd={handleDragEnd}
                        >
                            {isEditing && (
                                <div className={Styles.handle}>
                                    <GripVertical
                                        size={18}
                                        aria-hidden="true"
                                    />
                                    <b>{box.title}</b>
                                    <Select
                                        label={t.layout.position(box.title)}
                                        value={String(position)}
                                        options={positions}
                                        onChange={(index) =>
                                            setOrder(
                                                page,
                                                moveBox(
                                                    order,
                                                    id,
                                                    Number(index)
                                                )
                                            )
                                        }
                                    />
                                </div>
                            )}
                            {!isEditing && (
                                <BoxSettings
                                    fields={others}
                                    title={box.title}
                                    values={values}
                                    onChange={(next) =>
                                        saveSettings(
                                            next ?? { version: values.version }
                                        )
                                    }
                                />
                            )}
                            {/* no clicks inside while boxes are being moved */}
                            <div className={Styles.content} inert={isEditing}>
                                {box.content(values, tabs)}
                            </div>
                        </div>
                    );
                })}
            </div>
        </>
    );
};

export default Board;
