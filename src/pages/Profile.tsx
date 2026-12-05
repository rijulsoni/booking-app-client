import { usePageMeta } from "@/hooks/use-page-meta";
import VerifyEmailNotice from "@/components/VerifyEmailNotice";
import { useAppDispatch } from "@/redux/hooks";
import { useMemo, useState, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { differenceInCalendarDays, format, parseISO } from "date-fns";
import { toast } from "sonner";
import { BadgeCheck, CalendarDays, Camera, Heart, KeyRound, LogOut, Mail, Pencil, Phone, Luggage, CheckCircle2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SafeImage from "@/components/SafeImage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { RootState } from "@/redux/store/store";
import { signOut, updateProfileImage } from "@/redux/slices/userSlice";
import { useMyBookings } from "@/lib/queries";
import { useHotelIds } from "@/lib/guest-lists";

const MAX_AVATAR_BYTES = 5 * 1024 * 1024;

const UserProfile = () => {
  usePageMeta("Your profile");
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { userInfo } = useSelector((state: RootState) => state.user);
  const [preview, setPreview] = useState<string>();
  const bookings = useMyBookings();
  const savedCount = useHotelIds("saved").length;

  const stats = useMemo(() => {
    const list = bookings.data ?? [];
    const today = new Date();
    const upcoming = list
      .filter((b) => b.status === "confirmed" && differenceInCalendarDays(parseISO(b.check_out), today) >= 0)
      .sort((a, b) => parseISO(a.check_in).getTime() - parseISO(b.check_in).getTime());
    const completed = list.filter((b) => b.status === "completed" || (b.status === "confirmed" && differenceInCalendarDays(parseISO(b.check_out), today) < 0));
    const nights = completed.reduce((sum, b) => sum + (b.nights || differenceInCalendarDays(parseISO(b.check_out), parseISO(b.check_in))), 0);
    return { upcoming, completed: completed.length, nights };
  }, [bookings.data]);

  if (!userInfo) return null;
  const next = stats.upcoming[0];
  const initials = userInfo.name?.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const memberSince = userInfo.created_at ? format(parseISO(userInfo.created_at), "MMMM yyyy") : null;

  const changeAvatar = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > MAX_AVATAR_BYTES) {
      toast.error("Choose an image under 5 MB.");
      return;
    }
    setPreview(URL.createObjectURL(file));
    const body = new FormData();
    body.append("profile_picture", file);
    dispatch(updateProfileImage(body));
  };

  const signOutEverywhere = async () => {
    await dispatch(signOut());
    toast.success("Signed out on all your devices.");
    navigate("/");
  };

  const details = [
    { icon: Mail, label: "Email", value: userInfo.email, extra: userInfo.email_verified ? <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700"><BadgeCheck className="h-3.5 w-3.5" aria-hidden />Verified</span> : null },
    { icon: Phone, label: "Mobile number", value: userInfo.mobile_number, empty: "Add a number so the hotel can reach you" },
    { icon: Pencil, label: "About you", value: userInfo.bio, empty: "Tell hotels a little about yourself" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <Header />
      <main className="container mx-auto max-w-5xl flex-1 px-4 py-8 md:py-12">
        {userInfo.email_verified === false && <VerifyEmailNotice email={userInfo.email} className="mb-6" />}

        {/* Identity */}
        <section className="mb-6 flex flex-col items-start gap-5 rounded-2xl border bg-white p-6 sm:flex-row sm:items-center">
          <div className="relative">
            <Avatar className="h-20 w-20 ring-4 ring-hotel-light-blue">
              <AvatarImage src={preview ?? userInfo.profile_picture_url ?? undefined} alt="" />
              <AvatarFallback className="bg-hotel-blue text-2xl font-semibold text-white">{initials}</AvatarFallback>
            </Avatar>
            <label htmlFor="profile-image" className="absolute -bottom-1 -right-1 cursor-pointer rounded-full border bg-white p-1.5 shadow-sm hover:bg-gray-50 focus-within:ring-2 focus-within:ring-hotel-blue">
              <Camera className="h-4 w-4 text-hotel-blue" aria-hidden />
              <span className="sr-only">Change profile photo</span>
              <input type="file" id="profile-image" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={changeAvatar} />
            </label>
          </div>
          <div className="min-w-0 flex-1">
            <span className="travel-kicker">YOUR ACCOUNT</span>
            <h1 className="mt-1 truncate text-2xl font-semibold tracking-tight text-hotel-ink md:text-3xl">{userInfo.name}</h1>
            {memberSince && <p className="mt-1 text-sm text-gray-600">Member since {memberSince}</p>}
          </div>
          <Button asChild variant="outline"><Link to="/profile/edit"><Pencil className="mr-2 h-4 w-4" />Edit profile</Link></Button>
        </section>

        {/* Stats */}
        <section aria-label="Your travel so far" className="mb-6 grid gap-4 sm:grid-cols-3">
          {[
            { icon: Luggage, label: "Upcoming trips", value: stats.upcoming.length, to: "/bookings" },
            { icon: CheckCircle2, label: "Stays completed", value: stats.completed, hint: stats.nights ? `${stats.nights} nights in total` : undefined, to: "/bookings" },
            { icon: Heart, label: "Saved stays", value: savedCount, to: "/saved" },
          ].map(({ icon: Icon, label, value, hint, to }) => (
            <Link key={label} to={to} className="group rounded-xl border bg-white p-5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-hotel-blue">
              <div className="flex items-center justify-between text-sm text-gray-600">{label}<Icon className="h-4 w-4 text-hotel-blue" aria-hidden /></div>
              {bookings.isPending && label !== "Saved stays" ? <Skeleton className="mt-2 h-8 w-12" /> : <p className="mt-1 text-3xl font-semibold tabular-nums text-hotel-ink">{value}</p>}
              {hint && <p className="mt-0.5 text-xs text-gray-500">{hint}</p>}
            </Link>
          ))}
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            {/* Next trip */}
            <Card className="overflow-hidden">
              <CardContent className="p-0">
                <div className="flex items-center justify-between px-5 pt-5">
                  <h2 className="font-semibold text-hotel-ink">Your next trip</h2>
                  <Link to="/bookings" className="text-sm font-medium text-hotel-blue hover:underline">All bookings</Link>
                </div>
                {bookings.isPending ? (
                  <Skeleton className="m-5 h-28" />
                ) : next ? (
                  <Link to="/bookings" className="m-5 flex gap-4 rounded-xl border p-3 hover:bg-gray-50">
                    <SafeImage size={240} src={next.room?.image || next.hotel?.image} alt="" className="h-24 w-32 shrink-0 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-hotel-ink">{next.hotel?.name}</p>
                      <p className="truncate text-sm text-gray-600">{next.room?.name}</p>
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-gray-700">
                        <CalendarDays className="h-4 w-4 text-hotel-blue" aria-hidden />
                        {format(parseISO(next.check_in), "EEE d MMM")} – {format(parseISO(next.check_out), "EEE d MMM")}
                      </p>
                      <p className="mt-1 text-xs font-medium text-hotel-blue">
                        {(() => {
                          const days = differenceInCalendarDays(parseISO(next.check_in), new Date());
                          return days <= 0 ? "Happening now" : days === 1 ? "Tomorrow" : `In ${days} days`;
                        })()}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className="m-5 rounded-xl border border-dashed p-6 text-center text-sm text-gray-600">
                    Nothing booked yet.
                    <Button asChild size="sm" className="ml-3 bg-hotel-blue hover:bg-hotel-dark-blue"><Link to="/hotels">Find a stay</Link></Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Details */}
            <Card>
              <CardContent className="p-5">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="font-semibold text-hotel-ink">Personal details</h2>
                  <Link to="/profile/edit" className="text-sm font-medium text-hotel-blue hover:underline">Edit</Link>
                </div>
                <dl className="divide-y">
                  {details.map(({ icon: Icon, label, value, empty, extra }) => (
                    <div key={label} className="flex items-start gap-3 py-3.5">
                      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" aria-hidden />
                      <div className="min-w-0 flex-1">
                        <dt className="text-xs text-gray-500">{label}</dt>
                        <dd className={value ? "break-words text-gray-900" : "text-sm text-gray-500"}>
                          {value || <Link to="/profile/edit" className="text-hotel-blue hover:underline">{empty}</Link>}
                        </dd>
                      </div>
                      {extra}
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          </div>

          {/* Security */}
          <Card className="h-fit">
            <CardContent className="space-y-4 p-5">
              <h2 className="font-semibold text-hotel-ink">Sign-in and security</h2>
              <div className="flex gap-3 text-sm">
                <KeyRound className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" aria-hidden />
                <div>
                  <p className="text-gray-900">Password</p>
                  <p className="text-gray-600">We'll email you a link to choose a new one.</p>
                  <Link to="/forgot-password" className="mt-1 inline-block font-medium text-hotel-blue hover:underline">Change password</Link>
                </div>
              </div>
              <div className="flex gap-3 border-t pt-4 text-sm">
                <LogOut className="mt-0.5 h-4 w-4 shrink-0 text-gray-500" aria-hidden />
                <div>
                  <p className="text-gray-900">Signed in somewhere else?</p>
                  <p className="text-gray-600">Sign out on every device, including this one.</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={signOutEverywhere}>Sign out everywhere</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UserProfile;
