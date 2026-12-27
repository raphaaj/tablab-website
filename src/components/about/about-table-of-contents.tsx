'use client';

import { SectionHeadingLevel } from '@/components/common/section-heading';
import { useScrollSpy } from '@/hooks/use-scroll-spy';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import MuiLink from '@mui/material/Link';
import { FC, useMemo } from 'react';

export interface AboutTableOfContentsItem {
  id: string;
  label: string;
  level: SectionHeadingLevel;
}

export interface AboutTableOfContentsProps {
  sections: AboutTableOfContentsItem[];
}

const AboutTableOfContents: FC<AboutTableOfContentsProps> = ({ sections }) => {
  const sectionIds = useMemo(() => sections.map((section) => section.id), [sections]);
  const activeSectionId = useScrollSpy(sectionIds);

  return (
    <List disablePadding sx={{ position: 'sticky', top: (theme) => theme.spacing(2) }}>
      {sections.map(({ id, label, level }) => {
        const isActiveSection = id === activeSectionId;

        return (
          <ListItem key={id} sx={(theme) => ({ paddingLeft: theme.spacing(level * 3) })}>
            <MuiLink
              sx={(theme) => ({
                fontWeight: isActiveSection
                  ? theme.typography.fontWeightBold
                  : theme.typography.fontWeightRegular,
                borderLeft: isActiveSection ? 3 : 0,
                borderColor: 'primary',
                pl: 2,
              })}
              color={isActiveSection ? 'primary' : 'inherit'}
              underline="none"
              href={`#${id}`}
            >
              {label}
            </MuiLink>
          </ListItem>
        );
      })}
    </List>
  );
};

export default AboutTableOfContents;
