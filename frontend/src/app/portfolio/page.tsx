import Portfolio from "@/features/portfolio/list";
import { publishedPlans } from "@/services/portfolio";
export default async function Page() {
  return <Portfolio events={await publishedPlans()} />;
}
