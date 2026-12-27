'use client';

import { Link } from '@/i18n/navigation';
import Button, { ButtonProps } from '@mui/material/Button';
import { FC } from 'react';

export type LocalizedLinkButtonProps = ButtonProps<typeof Link>;

/**
 * A button that navigates within the current locale. The localized `Link` is not a client
 * reference, so it cannot be handed to MUI's `Button` from a server component.
 */
const LocalizedLinkButton: FC<LocalizedLinkButtonProps> = (props) => (
  <Button component={Link} {...props} />
);

export default LocalizedLinkButton;
