import { Link } from "react-router-dom";
import Icon from "@/components/common/Icon.jsx";
import {
  getCloudinaryImageSrcSet,
  getCloudinaryImageUrl,
} from "@/shared/utils/cloudinaryImage.js";
import "@/features/groups/styles/GroupCard.css";
import "@/styles/shared/GoToLink.css";
import Button from "@/components/common/Button.jsx";

export default function GroupCard({ group, currentUserId, onDelete }) {
  const member = group.members?.find(
    (member) =>
      member.user?._id === currentUserId || member.user === currentUserId,
  );

  const isAdmin =
    Boolean(currentUserId) &&
    (group.owner?._id === currentUserId ||
      group.owner === currentUserId ||
      member?.role === "admin");

  const isCreator =
    (group.owner?._id ?? group.owner)?.toString() === currentUserId?.toString();
  return (
    <article className="group-card">
      <div className="group-card__cover">
        {group.backgroundImageUrl && (
          <img
            src={getCloudinaryImageUrl(group.backgroundImageUrl, {
              width: 800,
              height: 320,
              crop: "fill",
            })}
            srcSet={getCloudinaryImageSrcSet(
              group.backgroundImageUrl,
              [400, 800, 1200],
              { height: 320, crop: "fill" },
            )}
            sizes="(max-width: 768px) 100vw, 400px"
            alt=""
            className="group-card__background"
            loading="lazy"
            decoding="async"
          />
        )}
      </div>

      <div className="group-card__body">
        <div className="group-card__heading">
          {group.logoUrl ? (
            <img
              src={getCloudinaryImageUrl(group.logoUrl, {
                width: 96,
                height: 96,
                crop: "fill",
              })}
              srcSet={getCloudinaryImageSrcSet(
                group.logoUrl,
                [96, 192, 288],
                { height: 96, crop: "fill" },
              )}
              sizes="48px"
              alt={`${group.name} logo`}
              className="group-card__logo"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="group-card__logo-fallback" aria-hidden="true">
              <Icon name="clapperboard" className="group-icon" />
            </div>
          )}

          <div>
            <h2>{group.name}</h2>
            <span>
              <Icon
                name={group.isPrivate ? "lock" : "users"}
                className="group-icon"
              />
              {group.isPrivate ? "Private" : "Public"}
            </span>
          </div>
        </div>

        <p>{group.description || "No description provided."}</p>

        <div className="group-card__meta">
          <span>
            <Icon name="users" className="group-icon" />
            {group.members?.length || 0} members
          </span>
          {isAdmin && (
            <span>
              <Icon name="settings" className="group-icon" />
              You are an Admin of this group
            </span>
          )}
        </div>

        {currentUserId && (
          <Link
            className="go-to-link"
            to={`/groups/${group._id}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon name="clapperboard" className="group-icon" />
            View group
          </Link>
        )}

        {isCreator && onDelete && (
          <Button
            type="button"
            className="group-card__delete-button"
            onClick={() => onDelete(group)}
          >
            <Icon name="trash" className="group-icon" />
            Delete group
          </Button>
        )}
      </div>
    </article>
  );
}
