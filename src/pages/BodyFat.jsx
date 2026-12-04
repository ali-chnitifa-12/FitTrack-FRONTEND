import { useContext } from "react";
import BodyFatPlanner from "../Components/BodyFatPlanner";
import PageHeading from "../Components/PageHeading";
import { AuthContext } from "../context/AuthContext";

export default function BodyFat() {
  const { user } = useContext(AuthContext);
  const accountId = user?.id ?? user?.email;

  return (
    <main className="fit-container py-8">
      <PageHeading title="Body fat" description="Build a plan and track your measurements over time." />
      <BodyFatPlanner key={accountId} accountId={accountId} />
    </main>
  );
}
