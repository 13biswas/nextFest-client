import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import { useManageEventDocuments } from "@/features/events/hooks/useManageEventDocuments";
import Icon from "@/components/common/Icon.jsx";
import "@/features/events/styles/ManageEventDocsCard.css";

export default function ManageEventDocsCard({ event }) {
  const {
    currentEventDocuments,
    documentsToAdd,
    setDocumentsToAdd,
    isAddingDocuments,
    busyReplacingDocumentId,
    busyDeletingDocumentId,
    isBusy,
    message,
    handleAddDocuments,
    handleReplace,
    handleDelete,
  } = useManageEventDocuments(event);

  return (
    <section className="manage-event-docs">
      <p className="manage-event-docs__event-title">
        <Icon name="ticket" className="event-icon" />
        {event.title}
      </p>

      <div className="manage-event-docs__add">
        <label htmlFor="additionalEventDocuments">
          <Icon name="upload" className="event-icon" />
          Add additional documents (PDFs)
        </label>

        <input
          id="additionalEventDocuments"
          type="file"
          accept="application/pdf,.pdf"
          multiple
          disabled={isBusy}
          onChange={(e) => {
            setDocumentsToAdd(Array.from(e.currentTarget.files || []));
            e.currentTarget.value = "";
          }}
        />

        {documentsToAdd.length > 0 && (
          <p>
            <Icon name="file" className="event-icon" />
            Selected: {documentsToAdd.map((file) => file.name).join(", ")}
          </p>
        )}

        <Button
          type="button"
          className="manage-event-docs__add-button"
          disabled={isBusy || documentsToAdd.length === 0}
          onClick={handleAddDocuments}
        >
          {isAddingDocuments ? (
            <Loader className="loader--inline" label="Adding..." />
          ) : (
            <>
              <Icon name="plus" className="event-icon" />
              Add Documents
            </>
          )}
        </Button>
      </div>

      {currentEventDocuments.length === 0 ? (
        <p className="manage-event-docs__empty">
          <Icon name="file" className="event-icon" />
          No event documents are attached.
        </p>
      ) : (
        <ul className="manage-event-docs__list">
          {currentEventDocuments.map((document) => (
            <li className="manage-event-docs__item" key={document._id}>
              <div className="manage-event-docs__details">
                <span className="manage-event-docs__name">
                  <Icon name="file" className="event-icon" />
                  {document.name}
                </span>
              </div>

              <div className="manage-event-docs__actions">
                <label className="manage-event-docs__replace">
                  {busyReplacingDocumentId === document._id ? (
                    <Loader className="loader--inline" label="Replacing..." />
                  ) : (
                    <>
                      <Icon name="upload" className="event-icon" />
                      Replace PDF
                    </>
                  )}
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    aria-label={`Replace ${document.name}`}
                    disabled={isBusy}
                    onChange={(e) => {
                      const file = e.currentTarget.files?.[0];
                      e.currentTarget.value = "";
                      if (file) {
                        handleReplace(document._id, file);
                      }
                    }}
                  />
                </label>

                <Button
                  type="button"
                  className="manage-event-docs__delete"
                  disabled={isBusy}
                  onClick={() => handleDelete(document)}
                >
                  {busyDeletingDocumentId === document._id ? (
                    <Loader className="loader--inline" label="Deleting..." />
                  ) : (
                    <>
                      <Icon name="trash" className="event-icon" />
                      Delete
                    </>
                  )}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {message && (
        <p className="manage-event-docs__message" role="status">
          <Icon name="check" className="event-icon" />
          {message}
        </p>
      )}
    </section>
  );
}
