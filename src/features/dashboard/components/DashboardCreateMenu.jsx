import Button from "@/components/common/Button.jsx";
import { useEffect, useRef, useState } from "react";
import DashboardIcon from "@/features/dashboard/components/DashboardIcon.jsx";

export default function DashboardCreateMenu({ onCreateEvent, onCreateGroup }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleCreate(callback) {
    setIsOpen(false);
    callback();
  }

  return (
    <div className="dashboard-create-menu" ref={menuRef}>
      <Button
        className="dashboard-create-menu__trigger"
        type="button"
        aria-label="Create"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <DashboardIcon name="plus" className="dashboard-icon" />
        <span>Create</span>
      </Button>

      {isOpen && (
        <div className="dashboard-create-menu__dropdown" role="menu">
          <Button
            type="button"
            role="menuitem"
            onClick={() => handleCreate(onCreateEvent)}
          >
            <DashboardIcon name="calendarPlus" className="dashboard-icon" />
            Create Event
          </Button>
          <Button
            type="button"
            role="menuitem"
            onClick={() => handleCreate(onCreateGroup)}
          >
            <DashboardIcon name="userPlus" className="dashboard-icon" />
            Create Group
          </Button>
        </div>
      )}
    </div>
  );
}
