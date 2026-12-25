import React from 'react'
import {Button, Card, Flex, Grid, Heading, Link, Text} from '@radix-ui/themes'
import {GitHubLogoIcon, ReaderIcon, ExclamationTriangleIcon, LockClosedIcon, FileTextIcon, HeartIcon} from '@radix-ui/react-icons'
import {Section, t} from '../parts'

const REPO = "https://github.com/kmmuntasir/sync-tab-groups-ng";
const LINKS = [
  ["https://kmmuntasir.github.io/sync-tab-groups-ng/?theme=ng#guide", ReaderIcon, "ngo_link_guide"],
  [REPO, GitHubLogoIcon, "ngo_link_source"],
  [REPO + "/issues", ExclamationTriangleIcon, "ngo_link_issues"],
  [REPO + "/blob/master/CHANGELOG.md", FileTextIcon, "ngo_link_changelog"],
  [REPO + "/blob/master/PRIVACY.md", LockClosedIcon, "ngo_link_privacy"],
];

export default function About() {
  return (
    <>
      <Card size="4">
        <Flex gap="5" align="center" wrap="wrap">
          <img src="/share/icons/ng-128.png" alt="" width="88" height="88"/>
          <Flex direction="column" gap="1" style={{flex: 1, minWidth: 240}}>
            <Heading size="7">Sync Tab Groups NG (Next Generation)</Heading>
            <Text color="gray">{t("ngo_version", [browser.runtime.getManifest().version])}</Text>
            <Text size="2" mt="2">{t("ngo_tagline")}</Text>
          </Flex>
        </Flex>
        <Flex gap="2" mt="5" wrap="wrap">
          {LINKS.map(([url, Icon, key]) => (
            <Button key={key} variant="soft" color="gray" asChild>
              <a href={url} target="_blank" rel="noreferrer"><Icon/> {t(key)}</a>
            </Button>
          ))}
        </Flex>
      </Card>
      <Grid columns={{initial: "1", md: "2"}} gap="4">
        <Section title={t("ngo_credits")}>
          <Text as="p" size="2" weight="medium" pt="3">{t("tribute")}</Text>
          <Text as="p" size="2" py="3">
            {t("ngo_credits_text")} <Link href="https://github.com/Morikko/sync-tab-groups" target="_blank">Sync Tab Groups</Link>
          </Text>
        </Section>
        <Section title={t("options_about_contribute_title")}>
          <Flex direction="column" gap="3" py="3">
            <Text size="2">{t("options_about_contribute")}</Text>
            <Text size="2">
              <HeartIcon style={{verticalAlign: "middle"}}/> {t("options_about_enjoy")}
            </Text>
          </Flex>
        </Section>
      </Grid>
    </>
  );
}
