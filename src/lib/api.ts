import {
  supabase,
  mapDbListing,
  categoryToDb,
  priceTypeToDb,
  formatEventDate,
  avatarColorFor,
  type DbListing,
  type DbApplication,
  type DbReview,
} from '@/lib/supabase';
import type { Application, Listing, Review } from '@/data';

export async function fetchListings(city?: string): Promise<Listing[]> {
  let query = supabase
    .from('listings')
    .select('*')
    .eq('status', 'active')
    .gt('event_date', new Date().toISOString())
    .order('event_date', { ascending: true })
    .limit(100);
  if (city) query = query.eq('city', city);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as DbListing[]).map(mapDbListing);
}

export async function createListing(
  userId: string,
  authorName: string,
  listing: {
    category: 'sport' | 'termin' | 'kviz' | 'karte';
    title: string;
    description: string;
    location: string;
    city: string;
    eventDate: string;
    priceType: 'fiksna' | 'oddo' | 'besplatno';
    price: number;
    priceFrom?: number;
    priceTo?: number;
    spotsTotal: number;
    skillLevel: string;
  },
): Promise<Listing> {
  const { data, error } = await supabase
    .from('listings')
    .insert({
      user_id: userId,
      author_name: authorName,
      category: categoryToDb(listing.category),
      title: listing.title,
      description: listing.description,
      location: listing.location,
      city: listing.city,
      event_date: listing.eventDate,
      price_type: priceTypeToDb(listing.priceType),
      price_min: listing.priceType === 'oddo' ? listing.priceFrom : listing.price,
      price_max: listing.priceType === 'oddo' ? listing.priceTo : null,
      spots_total: listing.spotsTotal,
      skill_level: listing.skillLevel,
      status: 'active',
    })
    .select('*')
    .single();
  if (error) throw new Error(error.message);
  return mapDbListing(data as DbListing);
}

function applicationLabel(app: DbApplication, listings: Map<string, DbListing>): Application {
  const l = listings.get(app.listing_id);
  return {
    id: app.id,
    listingId: app.listing_id,
    listingTitle: l?.title ?? 'Oglas',
    listingAuthorId: l?.user_id ?? null,
    listingAuthor: l?.author_name ?? 'Nepoznat autor',
    avatarColor: avatarColorFor(app.applicant_name),
    message: app.message,
    senderName: app.applicant_name,
    priceLabel: l
      ? l.price_type === 'free'
        ? 'Besplatno / Dogovor'
        : l.price_type === 'range' && l.price_max != null
          ? `${new Intl.NumberFormat('sr-RS').format(l.price_min ?? 0)} - ${new Intl.NumberFormat('sr-RS').format(l.price_max)} RSD`
          : `${new Intl.NumberFormat('sr-RS').format(l.price_min ?? 0)} RSD`
      : '',
    time: formatEventDate(app.created_at),
    status: app.status === 'pending' ? 'Poslato · Čeka se odgovor' : app.status,
    mine: false,
  };
}

export async function fetchMyApplications(userId: string): Promise<Application[]> {
  const { data: apps, error } = await supabase
    .from('applications')
    .select('*')
    .eq('applicant_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);

  const ids = [...new Set((apps as DbApplication[]).map((a) => a.listing_id))];
  const listingsMap = new Map<string, DbListing>();
  if (ids.length > 0) {
    const { data: listings } = await supabase
      .from('listings')
      .select('*')
      .in('id', ids);
    for (const l of (listings as DbListing[]) ?? []) listingsMap.set(l.id, l);
  }
  return (apps as DbApplication[]).map((a) => ({
    ...applicationLabel(a, listingsMap),
    mine: true,
  }));
}

export async function fetchIncomingApplications(userId: string): Promise<Application[]> {
  const { data: myListings, error: lErr } = await supabase
    .from('listings')
    .select('id')
    .eq('user_id', userId);
  if (error) throw new Error(lErr.message);
  const listingIds = ((myListings as { id: string }[]) ?? []).map((l) => l.id);
  if (listingIds.length === 0) return [];

  const { data: apps, error } = await supabase
    .from('applications')
    .select('*')
    .in('listing_id', listingIds)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);

  const { data: listings } = await supabase
    .from('listings')
    .select('*')
    .in('id', listingIds);
  const listingsMap = new Map<string, DbListing>();
  for (const l of (listings as DbListing[]) ?? []) listingsMap.set(l.id, l);
  return (apps as DbApplication[]).map((a) => applicationLabel(a, listingsMap));
}

export async function createApplication(
  userId: string,
  listing: Listing,
  applicantName: string,
  message: string,
): Promise<void> {
  const { error } = await supabase.from('applications').insert({
    listing_id: listing.dbId ?? String(listing.id),
    applicant_id: userId,
    applicant_name: applicantName,
    message,
    status: 'pending',
  });
  if (error) throw new Error(error.message);
}

export async function fetchReviewsForUser(userId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .eq('reviewed_user_id', userId)
    .order('created_at', { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return (data as DbReview[]).map((r) => ({
    id: r.id,
    reviewer: r.reviewer_name,
    avatarColor: avatarColorFor(r.reviewer_name),
    stars: r.rating,
    date: new Date(r.created_at).toLocaleDateString('sr-RS', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
    text: r.comment,
    reviewedUserId: r.reviewed_user_id,
  }));
}

export async function fetchReviewsForUsers(userIds: string[]): Promise<Record<string, Review[]>> {
  if (userIds.length === 0) return {};
  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .in('reviewed_user_id', userIds)
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  const out: Record<string, Review[]> = {};
  for (const r of data as DbReview[]) {
    const review: Review = {
      id: r.id,
      reviewer: r.reviewer_name,
      avatarColor: avatarColorFor(r.reviewer_name),
      stars: r.rating,
      date: new Date(r.created_at).toLocaleDateString('sr-RS', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      text: r.comment,
      reviewedUserId: r.reviewed_user_id,
    };
    (out[r.reviewed_user_id] ??= []).push(review);
  }
  return out;
}

export async function createReview(
  reviewerId: string,
  reviewerName: string,
  reviewedUserId: string,
  rating: number,
  comment: string,
): Promise<void> {
  const { error } = await supabase.from('reviews').insert({
    reviewer_id: reviewerId,
    reviewer_name: reviewerName,
    reviewed_user_id: reviewedUserId,
    rating,
    comment,
  });
  if (error) throw new Error(error.message);
}
