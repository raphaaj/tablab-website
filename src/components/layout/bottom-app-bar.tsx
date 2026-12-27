'use client';

import {
  getPageLinkOpacity,
  GITHUB_REPOSITORY_URL,
  LANGUAGE_OPTIONS,
  PageLink,
  PAGE_LINKS,
} from '@/components/layout/navigation-options';
import { Link } from '@/i18n/navigation';
import CreateIcon from '@mui/icons-material/Create';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import GitHubIcon from '@mui/icons-material/GitHub';
import HomeIcon from '@mui/icons-material/Home';
import InfoIcon from '@mui/icons-material/Info';
import MenuIcon from '@mui/icons-material/Menu';
import TranslateIcon from '@mui/icons-material/Translate';
import AppBar from '@mui/material/AppBar';
import Collapse from '@mui/material/Collapse';
import Drawer from '@mui/material/Drawer';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Slide from '@mui/material/Slide';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import useScrollTrigger from '@mui/material/useScrollTrigger';
import { useTranslations } from 'next-intl';
import NextLink from 'next/link';
import { FC, ReactElement, ReactNode, useState } from 'react';

export interface HideBottomAppBarOnScrollProps {
  children: ReactElement;
}

const HideBottomAppBarOnScroll: FC<HideBottomAppBarOnScrollProps> = ({ children }) => {
  const trigger = useScrollTrigger();

  return (
    <Slide appear={false} direction="up" in={!trigger}>
      {children}
    </Slide>
  );
};

export interface BottomAppBarProps {
  locale: string;
  currentPath: string;
}

const PAGE_ICONS: Record<PageLink['name'], ReactNode> = {
  homeLink: <HomeIcon />,
  editorLink: <CreateIcon />,
  aboutLink: <InfoIcon />,
};

const BottomAppBar: FC<BottomAppBarProps> = ({ currentPath, locale }) => {
  const t = useTranslations('layout');

  const [isDrawerMenuOpen, setIsDrawerMenuOpen] = useState<boolean>(false);
  const [isDrawerTranslationMenuOpen, setIsDrawerTranslationMenuOpen] = useState<boolean>(false);

  const handleOpenDrawerMenuAction = () => {
    setIsDrawerMenuOpen(true);
  };

  const handleCloseDrawerMenuAction = () => {
    setIsDrawerMenuOpen(false);
  };

  const handleDrawerTranslationMenuClick = () => {
    setIsDrawerTranslationMenuOpen(!isDrawerTranslationMenuOpen);
  };

  return (
    <HideBottomAppBarOnScroll>
      <AppBar position="fixed" color="primary" sx={{ top: 'auto', bottom: 0 }}>
        <Toolbar sx={{ justifyContent: 'space-around' }}>
          {PAGE_LINKS.map(({ href, name }) => (
            <Tooltip key={href} title={t(`navigation.${name}.shortLabel`)} arrow>
              <IconButton
                sx={{ opacity: getPageLinkOpacity(href, currentPath) }}
                color="inherit"
                component={Link}
                href={href}
                aria-label={t(`navigation.${name}.descriptiveLabel`)}
              >
                {PAGE_ICONS[name]}
              </IconButton>
            </Tooltip>
          ))}

          <Tooltip title={t('options.shortLabel')} arrow>
            <IconButton
              color="inherit"
              aria-label={t('options.descriptiveLabel')}
              aria-controls="menu-options"
              onClick={handleOpenDrawerMenuAction}
            >
              <MenuIcon />
            </IconButton>
          </Tooltip>

          <Drawer
            id="menu-options"
            anchor="right"
            open={isDrawerMenuOpen}
            onClose={handleCloseDrawerMenuAction}
          >
            <List>
              <ListItemButton onClick={handleDrawerTranslationMenuClick}>
                <ListItemIcon>
                  <TranslateIcon />
                </ListItemIcon>
                <ListItemText primary={t('options.language.shortLabel')} />
                {isDrawerTranslationMenuOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              </ListItemButton>

              <Collapse in={isDrawerTranslationMenuOpen} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {LANGUAGE_OPTIONS.map((language) => (
                    <ListItemButton
                      key={language}
                      selected={language === locale}
                      component={Link}
                      href={currentPath}
                      locale={language}
                    >
                      <ListItemText
                        inset
                        primary={t(`options.language.localeToLanguage.${language}`)}
                      />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>

              <ListItemButton
                component={NextLink}
                href={GITHUB_REPOSITORY_URL}
                target="_blank"
                rel="noreferrer"
                aria-label={t('navigation.gitHubRepositoryLink.descriptiveLabel')}
              >
                <ListItemIcon>
                  <GitHubIcon />
                </ListItemIcon>
                <ListItemText primary={t('navigation.gitHubRepositoryLink.shortLabel')} />
              </ListItemButton>
            </List>
          </Drawer>
        </Toolbar>
      </AppBar>
    </HideBottomAppBarOnScroll>
  );
};

export default BottomAppBar;
