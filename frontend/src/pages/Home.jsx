import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  BarChart3,
  Bell,                               
  BellRing,
  Building2,
  CalendarClock,
  CalendarCheck,
  ClipboardList,
  FileCheck2,
  Grid2X2,
  History,
  Laptop,
  LockKeyhole,
  MonitorSmartphone,
  MousePointerClick,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  Zap,
} from "lucide-react";

import { apiFetch } from "../utils/api";
import { RESOURCE_CATEGORIES } from "../utils/constants";
import { useAuth } from "../context/AuthContext";
import VideoShowcase from "../components/VideoShowcase";

// Asia/Dhaka campus date as YYYY-MM-DD.
const campusToday = () => {
  const bst = new Date(Date.now() + 6 * 60 * 60 * 1000);
  return bst.toISOString().slice(0, 10);
};

// Returns a campus date a given number of days after today.
const campusDateAfter = (days) => {
  const date = new Date(`${campusToday()}T00:00:00.000Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

const Home = () => {
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();

  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(true);
  const [activeWhy, setActiveWhy] = useState(2); // highlighted "Why choose" card

  useEffect(() => {
    apiFetch("/resources")
      .then((res) => res.json())
      .then((data) => setResources(data?.resources || []))
      .catch(() => setResources([]))
      .finally(() => setLoadingResources(false));
  }, []);

  const today = campusToday();
  const maximumBookingDate = campusDateAfter(4);

  const handleAvailability = (e) => {
    e.preventDefault();

    const form = e.target;

    const query = new URLSearchParams({
      resource: form.resource.value,
      date: form.date.value,
      startTime: form.startTime.value,
      endTime: form.endTime.value,
    });

    [...query.entries()].forEach(([key, value]) => {
      if (!value) query.delete(key);
    });

    navigate(`/availability?${query.toString()}`);
  };

  const categoryCards = [
    {
      title: "Computer Labs",
      category: "Computer Lab",
      description: "High-performance laboratories for learning and research.",
      image: "/images/computer-lab.jpg",
      icon: Laptop,
      iconColor: "bg-blue-600",
    },
    {
      title: "Seminar Rooms",
      category: "Seminar Room",
      description: "Modern spaces for classes, seminars and presentations.",
      image: "/images/seminar-room.jpg",
      icon: Users,
      iconColor: "bg-cyan-600",
    },
    {
      title: "Sports Facilities",
      category: "Sports Field",
      description: "Fields and courts for sports, training and recreation.",
      image: "/images/sports-field.jpg",
      icon: Trophy,
      iconColor: "bg-emerald-600",
    },
    {
      title: "Meeting Spaces",
      category: "Meeting Room",
      description: "Professional spaces for teamwork and collaboration.",
      image: "/images/meeting-room.jpg",
      icon: Building2,
      iconColor: "bg-orange-500",
    },
    {
      title: "Auditorium",
      category: "Auditorium",
      description: "A spacious venue for programs and presentations.",
      image: "/images/auditorium.jpg",
      icon: Building2,
      iconColor: "bg-indigo-600",
    },
    {
      title: "Conference Rooms",
      category: "Conference Room",
      description: "Formal rooms for academic and administrative meetings.",
      image: "/images/conference-room.jpg",
      icon: Users,
      iconColor: "bg-teal-600",
    },
    {
      title: "Indoor Games",
      category: "Indoor Games Room",
      description: "Indoor facilities for games and student recreation.",
      image: "/images/indoor-games.jpg",
      icon: Trophy,
      iconColor: "bg-amber-500",
    },
  ];

  const homeCategories = categoryCards.slice(0, 3);

  const steps = [
    {
      number: "1",
      title: "Discover",
      text: "Browse and search rooms, labs and fields by name or category.",
      icon: Search,
      numberColor: "bg-blue-600",
      iconColor: "bg-blue-50 text-blue-700",
    },
    {
      number: "2",
      title: "Check availability",
      text: "Pick a date and time slot and instantly see what is free.",
      icon: CalendarCheck,
      numberColor: "bg-cyan-600",
      iconColor: "bg-cyan-50 text-cyan-700",
    },
    {
      number: "3",
      title: "Request booking",
      text: "Send a booking request and track its status from your dashboard.",
      icon: ClipboardList,
      numberColor: "bg-emerald-600",
      iconColor: "bg-emerald-50 text-emerald-700",
    },
    {
      number: "4",
      title: "Get approval",
      text: "An admin reviews your request and approves or rejects it with a reason.",
      icon: ShieldCheck,
      numberColor: "bg-orange-500",
      iconColor: "bg-orange-50 text-orange-600",
    },
  ];

  const features = [
    {
      title: "Real-time Availability",
      text: "See open spaces instantly",
      icon: CalendarCheck,
      iconColor: "bg-blue-100 text-blue-700",
    },
    {
      title: "Advance Booking",
      text: "Book today or up to 4 days ahead",
      icon: CalendarClock,
      iconColor: "bg-cyan-100 text-cyan-700",
    },
    {
      title: "Smart Search",
      text: "Find the right resource fast",
      icon: Search,
      iconColor: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Easy Requests",
      text: "Book in just a few clicks",
      icon: MousePointerClick,
      iconColor: "bg-orange-100 text-orange-600",
    },
    {
      title: "Admin Verified",
      text: "Reliable approval workflow",
      icon: ShieldCheck,
      iconColor: "bg-blue-100 text-blue-700",
    },
    {
      title: "Status Tracking",
      text: "Follow every request",
      icon: FileCheck2,
      iconColor: "bg-cyan-100 text-cyan-700",
    },
    {
      title: "Instant & Email Notifications",
      text: "Receive booking approval and rejection updates instantly",
      icon: BellRing,
      iconColor: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Secure Access",
      text: "Role-based campus access",
      icon: LockKeyhole,
      iconColor: "bg-orange-100 text-orange-600",
    },
    {
      title: "Seven Categories",
      text: "Spaces for every campus need",
      icon: Grid2X2,
      iconColor: "bg-blue-100 text-blue-700",
    },
    {
      title: "Booking History",
      text: "Review past and upcoming bookings",
      icon: History,
      iconColor: "bg-cyan-100 text-cyan-700",
    },
    {
      title: "Usage Reports",
      text: "Understand resource activity",
      icon: BarChart3,
      iconColor: "bg-emerald-100 text-emerald-700",
    },
    {
      title: "Responsive Design",
      text: "Works smoothly on every device",
      icon: MonitorSmartphone,
      iconColor: "bg-orange-100 text-orange-600",
    },
  ];

  // "Why choose UniReserve" cards (outcome-focused, all true to the app).
  const whyChoose = [
    {
      icon: ShieldCheck,
      title: "Admin-approved bookings",
      color: {
        solid: "bg-blue-700",
        solidText: "text-blue-100",
        soft: "bg-blue-100",
        softIcon: "text-blue-700",
        ring: "border-blue-700",
        ringSoft: "border-blue-300",
        dot: "bg-blue-700",
        line: "bg-blue-400",
      },
      text: "Every request is reviewed by an admin and approved or rejected with a clear reason.",
    },
    {
      icon: CalendarClock,
      title: "Clash-free schedule",
      color: {
        solid: "bg-cyan-700",
        solidText: "text-cyan-100",
        soft: "bg-cyan-100",
        softIcon: "text-cyan-700",
        ring: "border-cyan-700",
        ringSoft: "border-cyan-300",
        dot: "bg-cyan-700",
        line: "bg-cyan-400",
      },
      text: "Time slots are checked for overlaps again before approval, helping you avoid double-booking.",
    },
    {
      icon: Bell,
      title: "Always in the loop",
      color: {
        solid: "bg-emerald-700",
        solidText: "text-emerald-100",
        soft: "bg-emerald-100",
        softIcon: "text-emerald-700",
        ring: "border-emerald-700",
        ringSoft: "border-emerald-300",
        dot: "bg-emerald-700",
        line: "bg-emerald-400",
      },
      text: "Track each request and get an in-app notification as soon as its status changes.",
    },
    {
      icon: MousePointerClick,
      title: "Simple for everyone",
      color: {
        solid: "bg-orange-700",
        solidText: "text-orange-100",
        soft: "bg-orange-100",
        softIcon: "text-orange-700",
        ring: "border-orange-700",
        ringSoft: "border-orange-300",
        dot: "bg-orange-700",
        line: "bg-orange-400",
      },
      text: "Students and teachers can search, check availability and book in just a few clicks.",
    },
    {
      icon: LockKeyhole,
      title: "Secure by design",
      color: {
        solid: "bg-teal-700",
        solidText: "text-teal-100",
        soft: "bg-teal-100",
        softIcon: "text-teal-700",
        ring: "border-teal-700",
        ringSoft: "border-teal-300",
        dot: "bg-teal-700",
        line: "bg-teal-400",
      },
      text: "Passwords are hashed and admin access is protected on the server, not just hidden.",
    },
  ];

  // Three states, like the shipment-journey reference:
  //   before the active card = light tint of the card's OWN colour,
  //   active card            = solid card colour (hover moves it),
  //   after the active card  = grey.
  const whyLook = (item, state) => {
    if (state === "active") {
      return {
        card: `${item.color.solid} shadow-lg`,
        title: "text-white",
        text: item.color.solidText,
        icon: "bg-white/20 text-white",
        number: item.color.solidText,
      };
    }

    if (state === "done") {
      return {
        card: item.color.soft,
        title: "text-slate-800",
        text: "text-slate-600",
        icon: `bg-white ${item.color.softIcon}`,
        number: "text-slate-500",
      };
    }

    return {
      card: "bg-slate-100",
      title: "text-slate-700",
      text: "text-slate-500",
      icon: "bg-white text-slate-400",
      number: "text-slate-400",
    };
  };

  const whyState = (index) =>
    index < activeWhy ? "done" : index === activeWhy ? "active" : "upcoming";

  // The round marker on the timeline: it takes the colour of its own card.
  const renderWhyDot = (state, item) =>
    state === "active" ? (
      <span
        className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-[6px] bg-white transition-colors duration-300 ${item.color.ring}`}
      >
        <span className={`h-2.5 w-2.5 rounded-full ${item.color.dot}`} />
      </span>
    ) : (
      <span
        className={`relative z-10 h-6 w-6 rounded-full border-4 bg-white transition-colors duration-300 ${
          state === "done" ? item.color.ringSoft : "border-slate-300"
        }`}
      />
    );

  const whyLast = whyChoose.length - 1;
  const activeLine = whyChoose[activeWhy].color.line;

  return (
    <div className="font-['Times_New_Roman'] text-slate-900">
      {/* Hero section */}
      <section className="relative left-1/2 -mt-8 w-screen -translate-x-1/2 overflow-hidden shadow-xl">
        <img
          src="/images/hero-bg.png"
          alt="UniReserve smart campus"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-white/90 via-white/40 to-transparent" />

        <div className="relative grid min-h-[520px] items-center lg:grid-cols-2">
          <div className="z-10 px-6 py-14 sm:px-12 lg:pl-20 xl:pl-28">
            <div className="mb-5 flex items-center gap-3">
              <span className="text-sm font-bold uppercase tracking-[0.2em] text-cyan-700">
                Smart Campus Booking
              </span>

              <span className="h-[2px] w-16 bg-cyan-500" />
            </div>

            <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Reserve campus{" "}
              <span className="text-cyan-600">spaces without</span> the hassle.
            </h1>

            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-700">
              UniReserve makes it simple to find, book and manage labs, rooms,
              halls and fields across campus — so you can focus on what matters
              most.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/resources"
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-cyan-600 to-emerald-500 px-6 py-3 font-semibold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                Browse Resources
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                to="/availability"
                className="flex items-center gap-2 rounded-xl border border-emerald-500 bg-white/90 px-6 py-3 font-semibold text-emerald-700 transition hover:bg-emerald-500 hover:text-white"
              >
                <CalendarCheck className="h-5 w-5" />
                Check Availability
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <span className="flex items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
                <Zap className="h-4 w-4" />
                Book up to 4 days ahead
              </span>

              <span className="flex items-center gap-2 rounded-full border border-cyan-300 bg-cyan-50 px-4 py-2 text-sm font-medium text-cyan-700">
                <ShieldCheck className="h-4 w-4" />
                Admin verified
              </span>
            </div>
          </div>

          <div className="hidden lg:block" />
        </div>
      </section>

      {/* Quick availability form */}
      <section className="relative z-20 mx-auto -mt-8 max-w-6xl px-4">
        <form
          onSubmit={handleAvailability}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
              <Search className="h-5 w-5" />
            </span>

            <div>
              <h2 className="text-xl font-bold">Find an Available Space</h2>

              <p className="text-sm text-slate-500">
                Quickly check campus resource availability.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <fieldset>
              <label className="mb-2 block text-sm font-semibold">
                Resource
              </label>

              <select
                name="resource"
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              >
                <option value="">All resources</option>

                {resources.map((resource) => (
                  <option key={resource._id} value={resource._id}>
                    {resource.name}
                  </option>
                ))}
              </select>
            </fieldset>

            <fieldset>
              <label className="mb-2 block text-sm font-semibold">Date</label>

              <input
                name="date"
                type="date"
                defaultValue={today}
                min={today}
                max={maximumBookingDate}
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </fieldset>

            <fieldset>
              <label className="mb-2 block text-sm font-semibold">
                Start time
              </label>

              <input
                name="startTime"
                type="time"
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </fieldset>

            <fieldset>
              <label className="mb-2 block text-sm font-semibold">
                End time
              </label>

              <input
                name="endTime"
                type="time"
                className="h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
              />
            </fieldset>

            <div className="flex items-end">
              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-orange-600"
              >
                Check now
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </form>
      </section>

      {/* Ad video: right after the hero + quick form, where it is seen first */}
      <VideoShowcase />

      {/* Statistics */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-4 lg:border-r lg:border-slate-200">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-700">
              <Building2 className="h-7 w-7" />
            </span>

            <div>
              <p className="text-3xl font-bold text-blue-700">
                {loadingResources ? "..." : `${resources.length}+`}
              </p>

              <p className="font-bold">Resources</p>

              <p className="text-sm text-slate-500">
                Labs, rooms and fields
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 lg:border-r lg:border-slate-200">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Grid2X2 className="h-7 w-7" />
            </span>

            <div>
              <p className="text-3xl font-bold text-emerald-700">
                {RESOURCE_CATEGORIES.length}
              </p>

              <p className="font-bold">Categories</p>

              <p className="text-sm text-slate-500">
                Spaces for every need
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 lg:border-r lg:border-slate-200">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-orange-600">
              <Zap className="h-7 w-7" />
            </span>

            <div>
              <p className="text-2xl font-bold text-orange-600">Fast</p>

              <p className="font-bold">Approval</p>

              <p className="text-sm text-slate-500">
                Quick and easy process
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cyan-100 text-cyan-700">
              <ShieldCheck className="h-7 w-7" />
            </span>

            <div>
              <p className="text-2xl font-bold text-cyan-700">Secure</p>

              <p className="font-bold">Booking</p>

              <p className="text-sm text-slate-500">Safe and reliable</p>
            </div>
          </div>
        </div>
      </section>

      {/* Explore campus resources */}
      <section className="relative left-1/2 w-screen -translate-x-1/2 bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold uppercase tracking-[0.15em] text-blue-700">
                  Spaces for every purpose
                </span>

                <span className="h-[2px] w-14 bg-cyan-500" />
              </div>

              <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
                Explore Campus Resources
              </h2>
            </div>

            <Link
              to="/resources"
              className="flex items-center gap-2 font-semibold text-blue-700 transition hover:text-cyan-700"
            >
              View all resources
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {homeCategories.map((category) => {
              const CategoryIcon = category.icon;

              return (
                <Link
                  key={category.category}
                  to={`/resources?category=${encodeURIComponent(
                    category.category
                  )}`}
                  className="group relative min-h-[320px] overflow-hidden rounded-2xl shadow-md transition duration-300 hover:-translate-y-2 hover:shadow-xl"
                >
                  <img
                    src={category.image}
                    alt={category.title}
                    className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-900/25 to-transparent" />

                  <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full shadow-lg ${category.iconColor}`}
                    >
                      <CategoryIcon className="h-5 w-5" />
                    </span>

                    <h3 className="mt-4 text-xl font-bold">
                      {category.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-200">
                      {category.description}
                    </p>

                    <span className="mt-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/60 transition group-hover:bg-white group-hover:text-blue-900">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* How UniReserve works */}
      <section className="relative left-1/2 w-screen -translate-x-1/2 bg-white py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-10 text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="text-sm font-bold uppercase tracking-[0.15em] text-blue-700">
                Simple steps, bigger opportunities
              </span>

              <span className="h-[2px] w-16 bg-cyan-500" />
            </div>

            <h2 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
              How UniReserve Works
            </h2>
          </div>

          {/* Desktop */}
          <div className="relative hidden lg:block">
            <div className="absolute left-[10%] right-[10%] top-8 border-t-2 border-dashed border-blue-200" />

            <div className="relative z-10 grid grid-cols-4">
              {steps.map((step) => {
                const StepIcon = step.icon;

                return (
                  <div
                    key={step.number}
                    className="flex flex-col items-center px-5 text-center"
                  >
                    <div className="flex items-center gap-5 bg-white px-3">
                      <span
                        className={`flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold text-white shadow-lg ring-8 ring-white ${step.numberColor}`}
                      >
                        {step.number}
                      </span>

                      <span
                        className={`flex h-16 w-16 items-center justify-center rounded-full ring-8 ring-white ${step.iconColor}`}
                      >
                        <StepIcon className="h-8 w-8" strokeWidth={2.2} />
                      </span>
                    </div>

                    <h3 className="mt-5 text-xl font-bold text-slate-950">
                      {step.title}
                    </h3>

                    <p className="mt-2 max-w-[250px] text-base leading-relaxed text-slate-600">
                      {step.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Mobile and tablet */}
          <div className="grid gap-5 sm:grid-cols-2 lg:hidden">
            {steps.map((step) => {
              const StepIcon = step.icon;

              return (
                <div
                  key={step.number}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="flex flex-col items-center">
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white ${step.numberColor}`}
                    >
                      {step.number}
                    </span>

                    <span className="my-2 h-8 border-l-2 border-dashed border-blue-200" />

                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-full ${step.iconColor}`}
                    >
                      <StepIcon className="h-6 w-6" />
                    </span>
                  </div>

                  <div className="pt-1">
                    <h3 className="text-xl font-bold text-slate-950">
                      {step.title}
                    </h3>

                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {step.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative left-1/2 w-screen -translate-x-1/2 overflow-hidden py-16 sm:py-20">
        <img
          src="/images/features-bg.png"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 bg-white/5" />

        <div className="relative mx-auto max-w-6xl px-4">
          <div className="mb-10 text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="text-sm font-bold uppercase tracking-[0.16em] text-blue-800">
                Smart campus booking
              </span>

              <span className="h-[2px] w-14 bg-cyan-700" />
            </div>

            <h2 className="mt-2 text-4xl font-bold text-slate-950 sm:text-5xl">
              Features
            </h2>

            <p className="mx-auto mt-3 max-w-2xl text-base text-slate-700 sm:text-lg">
              Simple tools that make campus resource booking fast, clear and
              reliable.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const FeatureIcon = feature.icon;

              return (
                <article
                  key={feature.title}
                  className="group flex min-h-[250px] flex-col items-center justify-center rounded-2xl border border-cyan-200/90 bg-white/95 p-7 text-center shadow-[0_14px_35px_rgba(15,89,150,0.18)] backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-cyan-400 hover:shadow-[0_20px_45px_rgba(6,182,212,0.30)]"
                >
                  <span
                    className={`flex h-20 w-20 items-center justify-center rounded-2xl shadow-sm transition duration-300 group-hover:scale-110 ${feature.iconColor}`}
                  >
                    <FeatureIcon className="h-10 w-10" strokeWidth={2} />
                  </span>

                  <h3 className="mt-6 text-xl font-bold text-slate-950">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
                    {feature.text}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Why choose UniReserve */}
      <section className="relative left-1/2 w-screen -translate-x-1/2 bg-slate-50 py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="mb-10 text-center">
            <div className="flex items-center justify-center gap-3">
              <span className="hidden h-[3px] w-14 bg-cyan-500 sm:block" />

              <span className="text-xl font-bold uppercase tracking-[0.12em] text-blue-700 sm:text-2xl lg:text-3xl">
                Why choose UniReserve
              </span>

              <span className="hidden h-[3px] w-14 bg-cyan-500 sm:block" />
            </div>

            <h2 className="mt-2 text-3xl font-bold sm:text-4xl">
              Built for campus life. Designed around you.
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            {/* Desktop: one row, many columns (horizontal timeline) */}
            <div className="hidden lg:grid lg:grid-cols-5">
              {whyChoose.map((item, index) => {
                const state = whyState(index);
                const look = whyLook(item, state);
                const ItemIcon = item.icon;

                return (
                  <div
                    key={item.title}
                    data-why-index={index}
                    tabIndex={0}
                    onMouseEnter={() => setActiveWhy(index)}
                    onFocus={() => setActiveWhy(index)}
                    onClick={() => setActiveWhy(index)}
                    className="flex cursor-pointer flex-col outline-none"
                  >
                    {/* dot + the line that joins it to its neighbours */}
                    <div className="relative flex h-8 items-center justify-center">
                      {index > 0 ? (
                        <span
                          className={`absolute left-0 right-1/2 h-[3px] ${
                            index <= activeWhy ? activeLine : "bg-slate-200"
                          }`}
                        />
                      ) : null}

                      {index < whyLast ? (
                        <span
                          className={`absolute left-1/2 right-0 h-[3px] ${
                            index < activeWhy ? activeLine : "bg-slate-200"
                          }`}
                        />
                      ) : null}

                      {renderWhyDot(state, item)}
                    </div>

                    <div
                      data-state={state}
                      className={`mx-2 mt-5 flex-1 rounded-xl p-5 transition-all duration-300 ${look.card}`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full ${look.icon}`}
                        >
                          <ItemIcon className="h-5 w-5" />
                        </span>

                        <span className={`text-xs font-semibold ${look.number}`}>
                          0{index + 1}
                        </span>
                      </div>

                      <h3
                        className={`mt-4 text-lg font-bold leading-snug ${look.title}`}
                      >
                        {item.title}
                      </h3>

                      <p
                        className={`mt-2 text-sm leading-relaxed ${look.text}`}
                      >
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Phone and tablet: the vertical timeline from the reference */}
            <div className="lg:hidden">
              {whyChoose.map((item, index) => {
                const state = whyState(index);
                const look = whyLook(item, state);
                const ItemIcon = item.icon;

                return (
                  <div
                    key={item.title}
                    data-why-index={index}
                    tabIndex={0}
                    onFocus={() => setActiveWhy(index)}
                    onClick={() => setActiveWhy(index)}
                    className="relative cursor-pointer pb-3 pl-12 outline-none last:pb-0"
                  >
                    {index > 0 ? (
                      <span
                        className={`absolute left-[14.5px] top-0 h-[34px] w-[3px] ${
                          index <= activeWhy ? activeLine : "bg-slate-200"
                        }`}
                      />
                    ) : null}

                    {index < whyLast ? (
                      <span
                        className={`absolute bottom-0 left-[14.5px] top-[34px] w-[3px] ${
                          index < activeWhy ? activeLine : "bg-slate-200"
                        }`}
                      />
                    ) : null}

                    <span className="absolute left-0 top-[18px] flex h-8 w-8 items-center justify-center">
                      {renderWhyDot(state, item)}
                    </span>

                    <div
                      data-state={state}
                      className={`rounded-xl p-5 transition-all duration-300 ${look.card}`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${look.icon}`}
                          >
                            <ItemIcon className="h-5 w-5" />
                          </span>

                          <h3 className={`text-lg font-bold ${look.title}`}>
                            {item.title}
                          </h3>
                        </div>

                        <span className={`text-xs font-semibold ${look.number}`}>
                          0{index + 1}
                        </span>
                      </div>

                      <p
                        className={`mt-3 text-sm leading-relaxed ${look.text}`}
                      >
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative left-1/2 w-screen -translate-x-1/2 bg-gradient-to-r from-slate-950 via-blue-950 to-cyan-900 py-14">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 text-center lg:flex-row lg:text-left">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-cyan-300">
              Ready to get started?
            </p>

            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              Your campus space is only a few clicks away.
            </h2>

            <p className="mt-2 text-slate-300">
              Book smarter. A more connected campus starts with you.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Link
              to="/resources"
              className="flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:-translate-y-1 hover:bg-orange-600"
            >
              Browse Resources
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to={isLoggedIn ? "/my-bookings" : "/register"}
              className="rounded-xl border border-white/60 px-6 py-3 font-semibold text-white transition hover:bg-white hover:text-blue-950"
            >
              {isLoggedIn ? "My Bookings" : "Create an account"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;