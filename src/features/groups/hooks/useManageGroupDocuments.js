import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  uploadGroupDocuments,
  deleteGroupDocument,
  replaceGroupDocument,
} from "@/services/groupService";
import toast from "react-hot-toast";

export function useManageGroupDocuments(group) {
  const { token } = useAuth();

  const [currentGroupDocuments, setCurrentGroupDocuments] = useState(
    () => group.documents,
  );

  const [documentsToAdd, setDocumentsToAdd] = useState([]);
  const [isAddingDocuments, setIsAddingDocuments] = useState(false);
  const [busyReplacingDocumentId, setBusyReplacingDocumentId] = useState(null);
  const [busyDeletingDocumentId, setBusyDeletingDocumentId] = useState(null);
  const [message, setMessage] = useState("");

  const isBusy =
    isAddingDocuments ||
    busyReplacingDocumentId !== null ||
    busyDeletingDocumentId !== null;

  const handleAddDocuments = async () => {
    if (!token) {
      setMessage("Please log in before managing group documents.");
      return;
    }

    if (documentsToAdd.length === 0) {
      setMessage("Select at least one PDF document.");
      return;
    }

    if (documentsToAdd.length > 5) {
      setMessage("You can add up to 5 PDF documents at a time.");
      return;
    }

    setIsAddingDocuments(true);

    try {
      const response = await uploadGroupDocuments(
        token,
        group._id,
        documentsToAdd,
      );

      setCurrentGroupDocuments(response.data);
      setDocumentsToAdd([]);
      toast.success("Documents added successfully.");
    } catch (error) {
      toast.error(error.message || "Could not add documents.");
    } finally {
      setIsAddingDocuments(false);
    }
  };

  const handleReplace = async (documentId, file) => {
    if (!token) {
      setMessage("Please log in before managing group documents.");
      return;
    }

    setBusyReplacingDocumentId(documentId);

    try {
      const response = await replaceGroupDocument(
        token,
        group._id,
        documentId,
        file,
      );

      setCurrentGroupDocuments((documents) =>
        documents.map((document) =>
          document._id === response.data._id ? response.data : document,
        ),
      );
      toast.success("Document replaced successfully.");
    } catch (error) {
      toast.error(error.message || "Could not replace the document.");
    } finally {
      setBusyReplacingDocumentId(null);
    }
  };

  const handleDelete = async (document) => {
    const confirmed = window.confirm(
      `Delete "${document.name}"? This cannot be undone.`,
    );

    if (!confirmed) return;

    if (!token) {
      setMessage("Please log in before managing group documents.");
      return;
    }

    setBusyDeletingDocumentId(document._id);

    try {
      const response = await deleteGroupDocument(
        token,
        group._id,
        document._id,
      );

      setCurrentGroupDocuments((documents) =>
        documents.filter((item) => item._id !== document._id),
      );
      toast.success(response.message || "Document deleted successfully.");
    } catch (error) {
      toast.error(error.message || "Could not delete the document.");
    } finally {
      setBusyDeletingDocumentId(null);
    }
  };

  return {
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
  };
}
