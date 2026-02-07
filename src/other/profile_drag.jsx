import React, { useState, useEffect, useRef } from "react";
import { User } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function DraggableProfileIcon({ phoneNumber }) {
  const navigate = useNavigate();
  const iconRef = useRef(null);
  const [pos, setPos] = useState(() => {
    const saved = localStorage.getItem("profileIconPos");
    return saved ? JSON.parse(saved) : { right: 20, bottom: 20 };
  });
  const dragging = useRef(false);
  const start = useRef({ x: 0, y: 0 });
  const lastPos = useRef(pos);

  useEffect(() => {
    const el = iconRef.current;
    if (!el) return;

    const onPointerDown = (e) => {
      dragging.current = true;
      start.current = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!dragging.current || !el) return;

      const dx = e.clientX - start.current.x;
      const dy = e.clientY - start.current.y;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = el.getBoundingClientRect();

      let newRight = lastPos.current.right - dx;
      let newBottom = lastPos.current.bottom - dy;

      const iconWidth = rect.width;
      const iconHeight = rect.height;

      // ✅ Keep within horizontal and vertical boundaries
      newRight = Math.min(
        Math.max(0, newRight),
        vw - iconWidth - 0
      );
      newBottom = Math.min(
        Math.max(0, newBottom),
        vh - iconHeight - 0
      );

      setPos({ right: newRight, bottom: newBottom });
    };

    const onPointerUp = () => {
      if (dragging.current) {
        lastPos.current = pos;
        localStorage.setItem("profileIconPos", JSON.stringify(pos));
      }
      dragging.current = false;
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointerdown", onPointerDown);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointerdown", onPointerDown);
    };
  }, [pos]);

  const handleClick = () => {
    if (!dragging.current && phoneNumber) {
      navigate(`/profile/${phoneNumber}`);
    }
  };

  return (
    <div
      ref={iconRef}
      onClick={handleClick}
      className="fixed z-50 flex items-center justify-center bg-blue-600 text-white rounded-full shadow-lg cursor-pointer hover:scale-110 active:scale-95 transition-transform"
      style={{
        right: pos.right,
        bottom: pos.bottom,
        width: 60,
        height: 60,
        touchAction: "none",
      }}
      title="Go to Profile"
    >
      <User size={26} />
    </div>
  );
}
