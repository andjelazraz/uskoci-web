import { useMemo, useState } from 'react';
import Header from '@/components/Header';
import ListingCard from '@/components/ListingCard';
import JoinModal from '@/components/JoinModal';
import PublishModal from '@/components/PublishModal';
import BottomNav, { type Tab } from '@/components/BottomNav';
import {
  SearchScreen,
  MessagesScreen,
  ProfileScreen,
  NotificationsSheet,
} from '@/components/Screens';
import UserProfileModal from '@/components/UserProfileModal';
import {
  INITIAL_LISTINGS,
  CATEGORIES,
  MOCK_REVIEWS,
  isUpcoming,
  type CategoryId,
  type Listing,
  type Review,
  type Signup,
} from '@/data';

export default function App() {
  const [city, setCity] = useState('Novi Sad');
  const [category, setCategory] = useState<CategoryId>('sve');
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [signups, setSignups] = useState<Signup[]>([]);
  const [reviews, setReviews] = useState<Record<string, Review[]>>(MOCK_REVIEWS);
  const [profileUser, setProfileUser] = useState<{
    name: string;
    avatarColor: string;
    isSelf: boolean;
  } | null>(null);
  const [tab, setTab] = useState<Tab>('pocetna');
  const [joinListing, setJoinListing] = useState<Listing | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      listings.filter(
        (l) =>
          isUpcoming(l) && (category === 'sve' || l.category === category),
      ),
    [listings, category],
  );

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 2600);
  };

  const handlePublish = (listing: Listing) => {
    setListings((prev) => [listing, ...prev]);
    setPublishOpen(false);
    setTab('pocetna');
    setCategory('sve');
    showToast('Tvoj oglas je objavljen!');
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col bg-neutral-100 shadow-sm">
      <Header
        city={city}
        onCityChange={setCity}
        onNotifications={() => setNotificationsOpen(true)}
      />

      <main className="flex-1 px-4 pb-28 pt-2">
        {tab === 'pocetna' && (
          <>
            <div className="-mx-4 overflow-x-auto no-scrollbar px-4 pb-1">
              <div className="flex w-max gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setCategory(c.id)}
                    className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                      category === c.id
                        ? 'bg-neutral-900 text-white shadow-sm'
                        : 'bg-white text-neutral-600 ring-1 ring-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="mt-3 px-1 text-xs font-medium text-neutral-500">
              Slobodna mesta u {city} — uskoči dok je još slobodno.
            </p>

            <div className="mt-3 space-y-3">
              {filtered.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-neutral-200/70">
                  <p className="text-sm font-semibold text-neutral-700">
                    Nema oglasa u ovoj kategoriji
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">
                    Budi prvi — pritisni "+" i objavi oglas.
                  </p>
                </div>
              ) : (
                filtered.map((l) => (
                  <ListingCard
                    key={l.id}
                    listing={l}
                    onOpen={(listing) => setJoinListing(listing)}
                    onOpenAuthor={(listing) =>
                      setProfileUser({
                        name: listing.author,
                        avatarColor: listing.avatarColor,
                        isSelf: listing.author === 'Ti',
                      })
                    }
                  />
                ))
              )}
            </div>
          </>
        )}

        {tab === 'pretraga' && (
          <SearchScreen
            listings={listings.filter((l) => isUpcoming(l))}
            onOpen={(listing) => setJoinListing(listing)}
          />
        )}
        {tab === 'poruke' && (
          <MessagesScreen
            signups={signups}
            onRate={(name, avatarColor) =>
              setProfileUser({ name, avatarColor, isSelf: false })
            }
          />
        )}
        {tab === 'profil' && (
          <ProfileScreen
            reviews={reviews['Ti'] ?? []}
            onViewReviews={() =>
              setProfileUser({ name: 'Ti', avatarColor: 'bg-emerald-600', isSelf: true })
            }
          />
        )}
      </main>

      <BottomNav active={tab} onChange={setTab} onPublish={() => setPublishOpen(true)} />

      <JoinModal
        listing={joinListing}
        onClose={() => setJoinListing(null)}
        onJoined={(signup) => {
          setSignups((prev) => [signup, ...prev]);
          showToast(`Prijavljen na "${signup.listingTitle}" kao ${signup.senderName}!`);
        }}
      />
      {publishOpen && (
        <PublishModal onClose={() => setPublishOpen(false)} onPublish={handlePublish} />
      )}
      {notificationsOpen && <NotificationsSheet onClose={() => setNotificationsOpen(false)} />}

      {profileUser && (
        <UserProfileModal
          name={profileUser.name}
          avatarColor={profileUser.avatarColor}
          isSelf={profileUser.isSelf}
          reviews={reviews[profileUser.name] ?? []}
          onClose={() => setProfileUser(null)}
          onAddReview={(name, review) =>
            setReviews((prev) => ({
              ...prev,
              [name]: [review, ...(prev[name] ?? [])],
            }))
          }
        />
      )}

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 w-[90%] max-w-sm -translate-x-1/2 rounded-full bg-neutral-900 px-5 py-3 text-center text-sm font-medium text-white shadow-lg animate-slide-up">
          {toast}
        </div>
      )}
    </div>
  );
}
