import toast from "react-hot-toast";
import { reviewJoinRequest } from "@/services/membershipService";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import Button from "@/components/common/Button.jsx";
import Icon from "@/components/common/Icon.jsx";

export default function JoinRequestList({ groupId, joinRequests }) {
  const { token } = useAuth();
  const queryClient = useQueryClient();

  async function handleReview(requestId, status) {
    let response;

    try {
      response = await reviewJoinRequest(token, groupId, requestId, status);
    } catch (error) {
      toast.error(error.message || "Could not review the join request.");
      return;
    }

    toast.success(
      response.message ||
        (status === "approved"
          ? "Join request approved."
          : "Join request rejected."),
    );

    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["groups", "join-requests", groupId],
      }),
      queryClient.invalidateQueries({
        queryKey: ["groups", "detail", groupId],
      }),
      queryClient.invalidateQueries({
        queryKey: ["groups"],
      }),
    ]);
  }

  if (!joinRequests?.length) {
    return (
      <p>
        <Icon name="inbox" className="group-icon" />
        No pending join requests.
      </p>
    );
  }

  return (
    <section className="group-detail__join-requests">
      <h3>
        <Icon name="inbox" className="group-icon" />
        Join Requests
      </h3>

      {joinRequests.map((request) => (
        <article className="group-detail__join-request" key={request._id}>
          <div>
            <strong>
              <Icon name="user" className="group-icon" />
              {request.user.name || "Unknown user"}
            </strong>
            <span>
              <Icon name="mail" className="group-icon" />
              {request.user?.email}
            </span>
          </div>

          <div className="group-detail__join-request-actions">
            <Button
              type="button"
              className="group-detail__join-request-approve"
              aria-label={`Approve ${request.user.name || "join request"}`}
              onClick={() => handleReview(request._id, "approved")}
            >
              <Icon name="check" className="group-icon" />
              Approve
            </Button>

            <Button
              type="button"
              className="group-detail__join-request-reject"
              aria-label={`Reject ${request.user.name || "join request"}`}
              onClick={() => handleReview(request._id, "rejected")}
            >
              <Icon name="close" className="group-icon" />
              Reject
            </Button>
          </div>
        </article>
      ))}
    </section>
  );
}
