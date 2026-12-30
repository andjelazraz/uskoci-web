import { useCallback, useEffect, useMemo, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import Header from '@/components/Header';
import ListingCard from '@/components/ListingCard';
import JoinModal from '@/components/JoinModal';
import PublishModal, { type NewListingPayload } from '@/components/PublishModal';
import AuthModal from '@/components/AuthModal';
import BottomNav, { type Tab } from '@/components/BottomNav';
import {
  SearchScreen,
  MessagesScreen,
  ProfileScreen,
  NotificationsSheet,
} from '@/components/Screens';
import UserProfileModal from '@/components/UserProfileModal';
import { supabase } from '@/lib/supabase';
import {
  CATEGORIES,
  MOCK_REVIEWS,
  colorForName,
  formatPrice,
  isUpcoming,
  mapDbListing,
  mapDbPriceType,
  type CategoryId,
  type DbListingRow,
  type Listing,
  type Review,
  type Signup,
} from '@/data';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [city, setCity] = useState('Novi Sad');
  const [category, setCategory] = useState<CategoryId>('sve');
  const [listings, setListings] = useState<Listing[]>([]);
  const [loadingListings, setLoadingListings] = useState(true);
  const [signups, setSignups] = useState<Signup[]>([]);
  const [dbReviews, setDbReviews] = useState<Record<string, Review[]>>({});
  const [localReviews, setLocalReviews] = useState<Record<string, Review[]>>(MOCK_REVIEWS);

  const [profileUser, setProfileUser] = useState<{
    name: string;
    userId?: string | null;
    avatarColor: string;
    isSelf: boolean;
  } | null>(null);

  const [tab, setTab] = useState<Tab>('pocetna');
  const [joinListing, setJoinListing] = useState<Listing | null>(null);
  const [publishOpen, setPublishOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const currentUserName = user
    ? String(
        user.user_metadata?.full_name ||
          user.email?.split('@')[0] ||
          'Korisnik',
      )
    : null;

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 2800);
  };

  const fetchListings = useCallback(async () => {
    setLoadingListings(true);
    const { data, error } = await supabase
      .from('listings')
      .select('*')
      .eq('status', 'active')
      .gt('event_date', new Date().toISOString())
      .order('event_date', { ascending: true });

    if (!error && data) {
      setListings((data as DbListingRow[]).map(mapDbListing));
    }
    setLoadingListings(false);
  }, []);

  const fetchReviews = useCallback(async () => {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      const grouped: Record<string, Review[]> = {};
      for (const r of data) {
        const key = r.reviewed_user_id as string;
        if (!grouped[key]) grouped[key] = [];
        grouped[key].push({
          id: r.id,
          reviewer: r.reviewer_name,
          avatarColor: colorForName(r.reviewer_name),
          stars: r.rating,
          date: new Date(r.created_at).toLocaleDateString('sr-RS', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          }),
          text: r.comment,
        });
      }
      setDbReviews(grouped);
    }
  }, []);

  const fetchApplications = useCallback(async (uid: string) => {
    const { data, error } = await supabase
      .from('applications')
      .select(
        'id, listing_id, applicant_id, applicant_name, message, created_at, listings(title, author_name, user_id, price_type, price_min, price_max)',
      )
      .order('created_at', { ascending: false });

    if (!error && data) {
      const mapped: Signup[] = data.map((row: Record<string, unknown>) => {
        const lst = row.listings as {
          title?: string;
          author_name?: string;
          user_id?: string | null;
          price_type?: string | null;
          price_min?: number | null;
          price_max?: number | null;
        } | null;

        const priceLabel = lst
          ? formatPrice({
              priceType: mapDbPriceType(lst.price_type ?? null),
              price: lst.price_min ?? 0,
              priceFrom: lst.price_min ?? 0,
              priceTo: lst.price_max ?? lst.price_min ?? 0,
            })
          : '';

        const isIncoming = row.applicant_id !== uid;
        const senderName = String(row.applicant_name || 'Korisnik');

        return {
          id: String(row.id),
          listingId: String(row.listing_id),
          listingTitle: lst?.title || 'Oglas',
          listingAuthor: lst?.author_name || 'Korisnik',
          listingOwnerId: lst?.user_id ?? null,
          avatarColor: colorForName(senderName),
          message: String(row.message || ''),
          senderName,
          priceLabel,
          time: new Date(String(row.created_at)).toLocaleTimeString('sr-RS', {
            hour: '2-digit',
            minute: '2-digit',
          }),
          status: 'Čeka se odgovor',
          isIncoming,
        };
      });
      setSignups(mapped);
    }
  }, []);

  useEffect(() => {
    fetchListings();
    fetchReviews();

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) fetchApplications(sessionUser.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const sessionUser = session?.user ?? null;
      setUser(sessionUser);
      if (sessionUser) {
        fetchApplications(sessionUser.id);
      } else {
        setSignups([]);
      }
    });

    return () => listener.subscription.unsubscribe();
  }, [fetchListings, fetchReviews, fetchApplications]);

  const filtered = useMemo(
    () =>
      listings.filter(
        (l) =>
          isUpcoming(l) &&
          (!l.city || l.city === city) &&
          (category === 'sve' || l.category === category),
      ),
    [listings, category, city],
  );

  const requireAuth = (action: () => void) => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    action();
  };

  const handlePublish = async (payload: NewListingPayload): Promise<boolean> => {
    if (!user || !currentUserName) {
      setAuthOpen(true);
      return false;
    }

    const { error } = await supabase.from('listings').insert({
      user_id: user.id,
      author_name: currentUserName,
      category: payload.category,
      title: payload.title,
      description: payload.description,
      location: payload.location,
      city: payload.city,
      event_date: payload.eventDate,
      price_type: payload.priceType,
      price_min: payload.priceMin,
      price_max: payload.priceMax ?? null,
      spots_total: 1,
      status: 'active',
    });

    if (error) {
      showToast('Greška pri objavi oglasa: ' + error.message);
      return false;
    }

    await fetchListings();
    setTab('pocetna');
    setCategory('sve');
    showToast('Tvoj oglas je objavljen u bazu!');
    return true;
  };

  const handleJoined = async (
    listing: Listing,
    senderName: string,
    message: string,
  ): Promise<boolean> => {
    if (!user) {
      setAuthOpen(true);
      return false;
    }

    const { error } = await supabase.from('applications').insert({
      listing_id: String(listing.id),
      applicant_id: user.id,
      applicant_name: senderName,
      message,
    });

    if (error) {
      showToast('Greška pri prijavi: ' + error.message);
      return false;
    }

    await fetchApplications(user.id);
    showToast(`Prijavljen na "${listing.title}"!`);
    return true;
  };

  const handleAddReview = async (
    name: string,
    targetUserId: string | null | undefined,
    stars: number,
    text: string,
  ): Promise<boolean> => {
    if (!user || !currentUserName) {
      setAuthOpen(true);
      return false;
    }

    if (targetUserId) {
      const { error } = await supabase.from('reviews').insert({
        reviewer_id: user.id,
        reviewer_name: currentUserName,
        reviewed_user_id: targetUserId,
        rating: stars,
        comment: text,
      });
      if (error) {
        showToast('Greška pri slanju ocene: ' + error.message);
        return false;
      }
      await fetchReviews();
    } else {
      setLocalReviews((prev) => ({
        ...prev,
        [name]: [
          {
            id: Date.now(),
            reviewer: currentUserName,
            avatarColor: 'bg-emerald-600',
            stars,
            date: new Date().toLocaleDateString('sr-RS', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            }),
            text,
          },
          ...(prev[name] ?? []),
        ],
      }));
    }

    showToast('Hvala! Tvoja recenzija je sačuvana.');
    return true;
  };

  const reviewsFor = (name: string, userId?: string | null): Review[] => {
    if (userId && dbReviews[userId]) return dbReviews[userId];
    return localReviews[name] ?? [];
  };

  const myPublishedCount = user
    ? listings.filter((l) => l.userId === user.id).length
    : 0;
  const myJoinedCount = signups.filter((s) => !s.isIncoming).length;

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
              {loadingListings ? (
                <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-neutral-200/70">
                  <p className="text-sm font-medium text-neutral-500">
                    Učitavanje oglasa...
                  </p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-neutral-200/70">
                  <p className="text-sm font-semibold text-neutral-700">
                    Nema oglasa u gradu {city} za ovu kategoriju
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
                    onOpen={(listing) => requireAuth(() => setJoinListing(listing))}
                    onOpenAuthor={(listing) =>
                      setProfileUser({
                        name: listing.author,
                        userId: listing.userId,
                        avatarColor: listing.avatarColor,
                        isSelf: Boolean(user && listing.userId === user.id),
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
            listings={listings.filter((l) => isUpcoming(l) && (!l.city || l.city === city))}
            onOpen={(listing) => requireAuth(() => setJoinListing(listing))}
          />
        )}

        {tab === 'poruke' && (
          <MessagesScreen
            signups={signups}
            currentUserName={currentUserName ?? undefined}
            onRate={(name, userId, avatarColor) =>
              requireAuth(() =>
                setProfileUser({ name, userId, avatarColor, isSelf: false }),
              )
            }
          />
        )}

        {tab === 'profil' && (
          <ProfileScreen
            userName={currentUserName}
            userEmail={user?.email ?? null}
            city={city}
            publishedCount={myPublishedCount}
            joinedCount={myJoinedCount}
            reviews={user ? reviewsFor(currentUserName ?? '', user.id) : []}
            onViewReviews={() => {
              if (user && currentUserName) {
                setProfileUser({
                  name: currentUserName,
                  userId: user.id,
                  avatarColor: 'bg-emerald-600',
                  isSelf: true,
                });
              }
            }}
            onLoginClick={() => setAuthOpen(true)}
            onLogoutClick={async () => {
              await supabase.auth.signOut();
              showToast('Odjavljen/a si.');
            }}
          />
        )}
      </main>

      <BottomNav
        active={tab}
        onChange={(nextTab) => {
          if (nextTab === 'poruke' && !user) {
            setAuthOpen(true);
            return;
          }
          setTab(nextTab);
        }}
        onPublish={() => requireAuth(() => setPublishOpen(true))}
      />

      <JoinModal
        listing={joinListing}
        defaultName={currentUserName ?? ''}
        onClose={() => setJoinListing(null)}
        onJoined={handleJoined}
      />

      {publishOpen && (
        <PublishModal
          city={city}
          onClose={() => setPublishOpen(false)}
          onPublish={handlePublish}
        />
      )}

      {authOpen && (
        <AuthModal
          onClose={() => setAuthOpen(false)}
          onSuccess={() => showToast('Uspešna prijava!')}
        />
      )}

      {notificationsOpen && (
        <NotificationsSheet onClose={() => setNotificationsOpen(false)} />
      )}

      {profileUser && (
        <UserProfileModal
          name={profileUser.name}
          userId={profileUser.userId}
          avatarColor={profileUser.avatarColor}
          isSelf={profileUser.isSelf}
          reviews={reviewsFor(profileUser.name, profileUser.userId)}
          onClose={() => setProfileUser(null)}
          onAddReview={(name, targetId, stars, text) =>
            new Promise((resolve) => {
              if (!user) {
                setAuthOpen(true);
                resolve(false);
                return;
              }
              handleAddReview(name, targetId, stars, text).then(resolve);
            })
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