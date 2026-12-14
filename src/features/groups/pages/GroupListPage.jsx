import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { getGroups } from "@/services/groupService";
import { useAuth } from "@/hooks/useAuth";
import GroupCard from "@/features/groups/components/GroupCard";
import DashboardHomeButton from "@/components/layout/DashboardHomeButton";
import Pagination from "@/components/common/Pagination";
import NextFestLogo from "@/components/common/NextFestLogo";
import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import Icon from "@/components/common/Icon.jsx";
import "@/features/groups/styles/GroupIcons.css";
import "@/features/groups/styles/GroupListPage.css";

export default function GroupListPage() {
  const { user } = useAuth();
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const limit = 10;

  const groupsQuery = useQuery({
    queryKey: ["groups", { page, limit, search }],
    queryFn: () => getGroups({ page, limit, search }),
  });

  const groups = groupsQuery.data?.data ?? [];
  const pagination = groupsQuery.data?.pagination ?? null;

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  let groupListContent;

  if (groupsQuery.isPending) {
    groupListContent = <Loader label="Loading groups..." />;
  } else if (groupsQuery.isError && !groupsQuery.data) {
    groupListContent = (
      <div className="group-list-page__feedback">
        <p role="alert">
          <Icon name="warning" className="group-icon" />
          {groupsQuery.error.message}
        </p>
        <Button
          className="query-retry-button"
          type="button"
          onClick={() => groupsQuery.refetch()}
        >
          <Icon name="refresh" className="group-icon" />
          Retry
        </Button>
      </div>
    );
  } else if (groups.length === 0) {
    groupListContent = (
      <p>
        <Icon name="clapperboard" className="group-icon" />
        {search
          ? `No groups found matching "${search}".`
          : "No groups available."}
      </p>
    );
  } else {
    groupListContent = (
      <>
        {groupsQuery.isError && (
          <p role="alert">
            <Icon name="warning" className="group-icon" />
            Could not refresh groups: {groupsQuery.error.message}
          </p>
        )}
        {groupsQuery.isFetching && (
          <p>
            <Icon name="refresh" className="group-icon" />
            Updating groups...
          </p>
        )}

        <div className="group-list-page__grid">
          {groups.map((group) => (
            <GroupCard
              key={group._id}
              group={group}
              currentUserId={user?._id}
            />
          ))}
        </div>
      </>
    );
  }

  return (
    <main className="group-list-page">
      {user && <DashboardHomeButton />}

      <header className="group-list-page__header">
        <div>
          <p className="group-list-page__eyebrow">
            <NextFestLogo />
          </p>
          <h1>
            <Icon name="clapperboard" className="group-icon" />
            Groups
          </h1>
          <p className="group-list-page__intro">Find your community.</p>
        </div>

        {!user && (
          <Link to="/login" className="group-list-page__login">
            Signup
          </Link>
        )}
      </header>

      <form className="group-list-page__search" onSubmit={handleSearch}>
        <label htmlFor="group-search">
          <Icon name="search" className="group-icon" />
          Search groups
        </label>
        <input
          id="group-search"
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search by name or description"
        />
        <Button type="submit">
          <Icon name="search" className="group-icon" />
          Search
        </Button>
        <Button type="button" onClick={handleClearSearch}>
          <Icon name="close" className="group-icon" />
          Clear
        </Button>
      </form>

      {pagination && (
        <div className="group-list-page__pagination">
          <Pagination setPage={setPage} pagination={pagination} label="Group" />
        </div>
      )}

      <section className="group-list-page__results" aria-label="Groups">
        {groupListContent}
      </section>

      {pagination && (
        <div className="group-list-page__pagination">
          <Pagination setPage={setPage} pagination={pagination} label="Group" />
        </div>
      )}
    </main>
  );
}
