"use client";

import { useEffect, useState } from "react";
import { Check, GripVertical, RotateCcw } from "lucide-react";

// Components
import BoxSettings from "@/components/BoxSettings";
import Select from "@/components/Select";

// Hooks
import useLang from "@/hooks/useLang";

// Store
import useLayoutStore from "@/store/useLayoutStore";

// Utils
import { moveBox, orderBoxes } from "@/utils/layout";
import { settingsOf } from "@/utils/settings";

// Styles
import Styles from "./styles.module.scss";

// The page's boxes in rows that fill the screen, in the order the user gave them.
// boxes: [{ id, kind, title, content, wide?, full? }] in the default order; kind: its settings, content: gets their values; wide: twice as wide, full: a row of its own
const Board = ({ page, boxes }) => {
  const { t } = useLang();
  const { orders, editing, setEditing, setOrder, settings, setSettings } = useLayoutStore();
  const [dragged, setDragged] = useState(null);
  const [over, setOver] = useState(null);
  const order = orderBoxes(boxes.map((b) => b.id), orders[page]);
  const positions = order.map((_, i) => ({ value: String(i), label: String(i + 1) }));

  // leaving the page ends editing
  useEffect(() => () => setEditing(false), [setEditing]);

  const end = () => {
    setDragged(null);
    setOver(null);
  };

  const drop = (e, index) => {
    e.preventDefault();
    if (dragged) setOrder(page, moveBox(order, dragged, index));
    end();
  };

  return (
    <>
      {editing && (
        <div className={Styles.bar}>
          <p>{t.layout.hint}</p>
          <button type="button" className="btn" onClick={() => setOrder(page)} disabled={!orders[page]}>
            <RotateCcw size={16} aria-hidden="true" /> {t.layout.reset}
          </button>
          <button type="button" className="btnPrimary" onClick={() => setEditing(false)}>
            <Check size={16} aria-hidden="true" /> {t.layout.done}
          </button>
        </div>
      )}

      <div className={Styles.board}>
        {order.map((id, i) => {
          const box = boxes.find((b) => b.id === id);
          const values = settingsOf(box.kind, settings[`${page}/${id}`]);
          return (
            <div
              key={id}
              className={Styles.box}
              data-wide={box.wide || undefined}
              data-full={box.full || undefined}
              data-editing={editing || undefined}
              data-dragged={dragged === id || undefined}
              data-over={(over === id && dragged !== id) || undefined}
              draggable={editing}
              onDragStart={(e) => {
                // Firefox only drags when there is data
                e.dataTransfer.setData("text/plain", id);
                e.dataTransfer.effectAllowed = "move";
                setDragged(id);
              }}
              onDragOver={(e) => {
                if (!dragged) return;
                e.preventDefault();
                setOver(id);
              }}
              onDrop={(e) => drop(e, i)}
              onDragEnd={end}
            >
              {editing && (
                <div className={Styles.handle}>
                  <GripVertical size={18} aria-hidden="true" />
                  <b>{box.title}</b>
                  <Select label={t.layout.position(box.title)} value={String(i)} options={positions} onChange={(index) => setOrder(page, moveBox(order, id, Number(index)))} />
                </div>
              )}
              {!editing && <BoxSettings kind={box.kind} title={box.title} values={values} onChange={(next) => setSettings(`${page}/${id}`, next)} />}
              {/* no clicks inside while boxes are being moved */}
              <div className={Styles.content} inert={editing}>
                {box.content(values)}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
};

export default Board;
