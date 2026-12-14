import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import Icon from "@/components/common/Icon.jsx";
import "@/features/groups/styles/ManageGroupDocsCard.css";
import { useManageGroupDocuments } from "@/features/groups/hooks/useManageGroupDocuments";

export default function ManageGroupDocsCard({ group }) {
  const {
    currentGroupDocuments,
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
  } = useManageGroupDocuments(group);
  return (
    <section className="manage-group-docs">
      <p className="manage-group-docs__group-title">
        <Icon name="clapperboard" className="group-icon" />
        {group.name}
      </p>

      <div className="manage-group-docs__add">
        <label htmlFor="additionalGroupDocuments">
          <Icon name="upload" className="group-icon" />
          Add additional documents (PDFs)
        </label>

        <input
          id="additionalGroupDocuments"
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
            <Icon name="file" className="group-icon" />
            Selected: {documentsToAdd.map((file) => file.name).join(", ")}
          </p>
        )}

        <Button
          type="button"
          className="manage-group-docs__add-button"
          disabled={isBusy || documentsToAdd.length === 0}
          onClick={handleAddDocuments}
        >
          {isAddingDocuments ? (
            <Loader className="loader--inline" label="Adding..." />
          ) : (
            <>
              <Icon name="plus" className="group-icon" />
              Add Documents
            </>
          )}
        </Button>
      </div>

      {currentGroupDocuments.length === 0 ? (
        <p>
          <Icon name="inbox" className="group-icon" />
          No group documents are attached.
        </p>
      ) : (
        <ul className="manage-group-docs__list">
          {currentGroupDocuments.map((document) => (
            <li className="manage-group-docs__item" key={document._id}>
              <div className="manage-group-docs__details">
                <span className="manage-group-docs__name">
                  <Icon name="file" className="group-icon" />
                  {document.name}
                </span>
              </div>

              <div className="manage-group-docs__actions">
                <label className="manage-group-docs__replace">
                  {busyReplacingDocumentId === document._id ? (
                    <Loader className="loader--inline" label="Replacing..." />
                  ) : (
                    <>
                      <Icon name="upload" className="group-icon" />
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
                  className="manage-group-docs__delete"
                  disabled={isBusy}
                  onClick={() => handleDelete(document)}
                >
                  {busyDeletingDocumentId === document._id ? (
                    <Loader className="loader--inline" label="Deleting..." />
                  ) : (
                    <>
                      <Icon name="trash" className="group-icon" />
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
        <p className="manage-group-docs__message" role="status">
          <Icon name="alert" className="group-icon" />
          {message}
        </p>
      )}
    </section>
  );
}
