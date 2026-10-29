import { use } from "react";
import { NavItem } from "./navigation";
import { NavigationItems } from "./NavigationItems/NavigationItems";
import { withPublicHrefs } from "./withPublicHrefs";

type SiteNavContentProps = Readonly<{
  loader: () => Promise<{
    data: NavItem[];
  }>;
  mobile: boolean;
}>

export function SiteNavContent({ loader, mobile }: SiteNavContentProps) {
  const { data } = use(loader())
  const navigation = withPublicHrefs(data)

  if (!navigation || navigation.length === 0) {
    return <p className="error">All angels weep about missing navigation</p>
  }

  return (

    <nav
      aria-label="Hauptnavigation"
    >
      <NavigationItems navigation={navigation} mobile={mobile} />
    </nav>
  )
}