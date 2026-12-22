import { HeroSection } from "@/english/sections/HeroSection";
import { TopicTicker } from "@/english/sections/TopicTicker";
import {
  persianStatsMonth,
  persianHeroContent,
  persianPlatforms,
  persianTickerTopics,
} from "./persianInstitutionalContent";

// Listed twice so that one loop is wider than the strip on large screens.
const tickerTopics = [...persianTickerTopics, ...persianTickerTopics];

export function PersianFirstView() {
  return (
    <>
      <HeroSection
        channels={persianPlatforms}
        className="ti-theme ti-theme--fa"
        content={persianHeroContent}
        locale="fa"
        month={persianStatsMonth}
      />
      <TopicTicker
        className="ti-theme ti-theme--fa"
        topics={tickerTopics}
      />
    </>
  );
}
