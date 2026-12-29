import { sql } from "drizzle-orm";
import type { DB } from "../database/connection.js";

export async function recentActivity(db: DB) {
  const result = await db.execute(sql`
SELECT * FROM (
 SELECT h.created_at AS at,h.actor,h.action,h.reference::text AS target,s.kind,h.detail,
 CASE WHEN o.id IS NULL THEN NULL WHEN o.delivered_at IS NOT NULL THEN 'Sent'
 WHEN o.superseded_at IS NOT NULL THEN 'Superseded'
 WHEN o.attempts>=7 THEN 'Failed' WHEN o.attempts>0 THEN 'Retrying' ELSE 'Queued' END AS delivery
 FROM history h JOIN submissions s USING(reference)
 LEFT JOIN outbox o ON o.reference=h.reference AND o.action=coalesce(h.detail->>'notice',h.action)
 UNION ALL SELECT s.created_at,NULL,'owner alert',s.reference::text,s.kind,NULL,CASE WHEN o.delivered_at IS NOT NULL THEN 'Sent' WHEN o.superseded_at IS NOT NULL THEN 'Superseded' WHEN o.attempts>=7 THEN 'Failed' WHEN o.attempts>0 THEN 'Retrying' ELSE 'Queued' END FROM outbox o JOIN submissions s USING(reference) WHERE o.action='owner'
 UNION ALL SELECT created_at,actor,action,entry,'portfolio',NULL,NULL FROM editorial_history
 UNION ALL SELECT created_at,created_by,'added',id::text,'roster',NULL,NULL FROM ushers WHERE created_at IS NOT NULL
) activity ORDER BY at DESC LIMIT 200`);
  return result.rows;
}
