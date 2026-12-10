"use client";

import { T, useContent, useEdit } from "./Edit";

// Counts up on scroll for visitors; plain editable number for the admin.
export default function StatValue({ i }: { i: number }) {
  const { stats } = useContent();
  const { editing } = useEdit();
  if (editing) return <T num p={`stats.${i}.value`} />;
  return <span data-count={stats[i].value}>0</span>;
}
