import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, jest } from '@jest/globals';
import '@/i18n';
import { useLanguageStore } from '@/state/languageStore';
import { useAuthStore } from '@/state/authStore';
import OffersScreen from '@/app/(drawer)';
import ContactsScreen from '@/app/(drawer)/contacts';
import TermsScreen from '@/app/(drawer)/terms';
import OfferDetailScreen from '@/app/offers/[id]';
import LoginScreen from '@/app/(drawer)/login';

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn() }),
  useLocalSearchParams: () => ({ id: 'offer001' }),
}));
jest.mock('expo-image', () => ({ Image: 'View' }));

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>,
  );
}

const TITLES =
  /Ski trip in the Alps|Weekend on Kopaonik|Past excursion|Summer camp/;

describe('guest offers screen', () => {
  it('lists offers by date without price or availability, flags past ones', async () => {
    useLanguageStore.getState().setLanguage('en');
    await renderWithQuery(<OffersScreen />);
    await screen.findByText('Ski trip in the Alps');

    const titles = screen
      .getAllByText(TITLES)
      .map((node) => node.props.children);
    expect(titles).toEqual([
      'Ski trip in the Alps',
      'Weekend on Kopaonik',
      'Past excursion',
      'Summer camp',
    ]);

    expect(
      screen.queryByText(/PAST|RSD|AVAILABLE|SOLD OUT|Coming Soon|€/),
    ).toBeNull();
    expect(screen.getAllByText('Members see prices')).toHaveLength(4);
    expect(screen.getByText('15 Jan 2027 to 22 Jan 2027')).toBeTruthy();
    expect(screen.getAllByLabelText('Save to favorites')).toHaveLength(4);
  });

  it('hides member-only filters from guests', async () => {
    useLanguageStore.getState().setLanguage('en');
    await renderWithQuery(<OffersScreen />);
    await screen.findByText('Ski trip in the Alps');

    await fireEvent.press(screen.getByText('Filters'));
    expect(screen.getByText('Date Range')).toBeTruthy();
    expect(screen.queryByText('Price Range')).toBeNull();
    expect(screen.queryByText('Available Only')).toBeNull();
    expect(screen.queryByText('Sort By')).toBeNull();

    await fireEvent.press(screen.getByLabelText('Close filters'));
    expect(screen.queryByText('Date Range')).toBeNull();
  });

  it('filters by category tab and search, then clears', async () => {
    useLanguageStore.getState().setLanguage('en');
    await renderWithQuery(<OffersScreen />);
    await screen.findByText('Ski trip in the Alps');

    await fireEvent.press(screen.getByRole('tab', { name: 'Camp' }));
    expect(screen.queryByText('Ski trip in the Alps')).toBeNull();
    expect(screen.getByText('Summer camp')).toBeTruthy();
    expect(screen.getByText('1 offer')).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: 'All' }));
    await fireEvent.changeText(
      screen.getByLabelText('Search offers'),
      'kopaonik',
    );
    expect(
      screen.getAllByText(TITLES).map((node) => node.props.children),
    ).toEqual(['Weekend on Kopaonik']);

    await fireEvent.changeText(screen.getByLabelText('Search offers'), 'zzz');
    expect(screen.getByText('No matching ski trips')).toBeTruthy();
    await fireEvent.press(screen.getByText('Clear All'));
    expect(screen.getAllByText(TITLES)).toHaveLength(4);
  });
});

describe('login screen', () => {
  it('toggles password masking from the visibility button', async () => {
    useLanguageStore.getState().setLanguage('en');
    await render(<LoginScreen />);

    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
    await fireEvent.press(screen.getByLabelText('Show password'));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
    await fireEvent.press(screen.getByLabelText('Hide password'));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
  });

  it('asks for both fields before submitting', async () => {
    useLanguageStore.getState().setLanguage('en');
    await render(<LoginScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Log in' }));
    expect(screen.getAllByText('This field is required')).toHaveLength(2);
  });
});

describe('guest offer details', () => {
  it('shows membership contact details before opening the phone app', async () => {
    useLanguageStore.getState().setLanguage('en');
    const openURL = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);

    await renderWithQuery(<OfferDetailScreen />);
    await screen.findByText('Ski trip in the Alps');
    expect(screen.queryByText(/€|AVAILABLE/)).toBeNull();
    await fireEvent.press(screen.getByText('How to get membership'));

    expect(
      screen.getByText(
        'Contact the club office at this number to ask about joining:',
      ),
    ).toBeTruthy();
    expect(screen.getByText('+381 600 218 657')).toBeTruthy();
    expect(openURL).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByText('Call'));
    expect(openURL).toHaveBeenCalledWith('tel:+381600218657');
    openURL.mockRestore();
  });

  it('shows the favorite prompt when a guest taps the favorite button', async () => {
    useLanguageStore.getState().setLanguage('en');
    useAuthStore.getState().clearUser();

    await renderWithQuery(<OfferDetailScreen />);
    await screen.findByText('Ski trip in the Alps');

    await fireEvent.press(screen.getByLabelText('Save to favorites'));

    expect(
      screen.getByText(
        'Please log in or become a member to add offers to your favorites.',
      ),
    ).toBeTruthy();
  });
});

describe('static screens', () => {
  it('shows the contact links', async () => {
    useLanguageStore.getState().setLanguage('en');
    await render(<ContactsScreen />);
    expect(screen.getByText('+381 600 218 657')).toBeTruthy();
    expect(screen.getByText('info@skimanijaci.com')).toBeTruthy();
    expect(screen.getAllByText('@skimanijaci')).toHaveLength(2);
  });

  it('renders terms in the selected language', async () => {
    useLanguageStore.getState().setLanguage('sr');
    await render(<TermsScreen />);
    expect(screen.getAllByText(/uslovi/).length).toBeGreaterThan(0);
  });
});
