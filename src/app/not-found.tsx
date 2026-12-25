import { Bar, Empty, Go, Screen } from "@/components/ui";
export default function NotFound() { return <Screen><Bar back="/" title="Not found" /><Empty plate="walnut-salad" title="This plate is empty" text="The page you wanted isn’t on the menu."><Go href="/" how="tab" className="big !w-auto">Back to the table</Go></Empty></Screen>; }
