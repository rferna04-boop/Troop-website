import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Heart, Calendar, MapPin, Users, Truck, Clock,
  CheckCircle, ExternalLink, Mail, RefreshCw,
  ShieldCheck, Sparkles, Building2, AlertCircle, X, Send
} from 'lucide-react';

const FOOD_DRIVE_API_URL =
  'https://script.google.com/macros/s/AKfycbwmhNlcdqTN56jmart3oLC25nkKNh9Sn0BynANHqAa0xwQVk0WUMaH2qUDoWcPRnUGy/exec';

const EVENT_DATES = [
  { key: '2027-02-06', shortLabel: 'Feb 6', fullLabel: 'Sat, Feb 6, 2027', subtitle: 'Store Collection Day 1' },
  { key: '2027-02-13', shortLabel: 'Feb 13', fullLabel: 'Sat, Feb 13, 2027', subtitle: 'Store Collection Day 2' },
  { key: '2027-02-20', shortLabel: 'Feb 20', fullLabel: 'Sat, Feb 20, 2027', subtitle: 'Store Collection Day 3' },
  { key: '2027-02-27', shortLabel: 'Feb 27', fullLabel: 'Sat, Feb 27, 2027', subtitle: 'Pre-Sort & Delivery' },
];

const STORE_LOCATIONS = [
  {
    name: 'Stop & Shop #686 (Unionville)',
    address: '1799 Farmington Ave, Unionville, CT 06085',
  },
  {
    name: 'Highland Park Market (Farmington)',
    address: '204 Main St, Farmington, CT 06032',
  },
];

const VEHICLE_TYPES = [
  'Box Truck / Commercial Vehicle',
  'Cargo Van / Sprinter',
  'Pickup Truck',
  'Large SUV / Minivan',
];

const ROUTE_SCOPES = [
  'Store-to-Storage Runs (Feb 6, 13, 20)',
  'Storage-to-Pantry Delivery (Feb 27)',
  'Both Store Runs & Final Pantry Delivery',
];

const SUBMISSION_TYPES = [
  {
    value: 'Group / Organization',
    title: 'Group / Organization',
    desc: 'Claim a table or multiple spots for your club, business, church, team, or unit.',
  },
  {
    value: 'Individual',
    title: 'Individual Volunteer',
    desc: 'Sign up yourself or your family for a 2-hour community shift.',
  },
  {
    value: 'Partners & Guests',
    title: 'Partners & Guests',
    desc: 'First responders, town & state officials, and civic guest appearances.',
  },
];

const PARTNER_CATEGORIES = [
  'Community / Civic Organization',
  'Local Business / Sponsor',
  'First Responders / Town & State Officials',
  'Scouting Group',
  'Faith / School / Youth Group',
];

const buildDefaultShifts = () => {
  const shifts = [];
  let counter = 1;
  const padId = () => `SH-${String(counter++).padStart(3, '0')}`;
  const storeDates = ['2027-02-06', '2027-02-13', '2027-02-20'];
  const twoHourSlots = ['9:00 AM - 11:00 AM', '11:00 AM - 1:00 PM', '1:00 PM - 3:00 PM'];

  storeDates.forEach((eventDate) => {
    STORE_LOCATIONS.forEach((store) => {
      twoHourSlots.forEach((slot) => {
        shifts.push({
          Shift_ID: padId(),
          Event_Date: eventDate,
          Location: store.name,
          Address: store.address,
          Role_or_Table: 'Entrance A (Table 1)',
          Shift_Time: slot,
          Shift_Type: 'Volunteer / Group',
          Target_Capacity: 2,
          Filled_Spots: 0,
          Remaining_Spots: 2,
          Status: 'Open',
          Claimed_By_Org: '',
        });
      });
      twoHourSlots.forEach((slot) => {
        shifts.push({
          Shift_ID: padId(),
          Event_Date: eventDate,
          Location: store.name,
          Address: store.address,
          Role_or_Table: 'Entrance B (Table 2)',
          Shift_Time: slot,
          Shift_Type: 'Volunteer / Group',
          Target_Capacity: 2,
          Filled_Spots: 0,
          Remaining_Spots: 2,
          Status: 'Open',
          Claimed_By_Org: '',
        });
      });
      twoHourSlots.forEach((slot) => {
        shifts.push({
          Shift_ID: padId(),
          Event_Date: eventDate,
          Location: store.name,
          Address: store.address,
          Role_or_Table: 'Leader / Runner',
          Shift_Time: slot,
          Shift_Type: 'Leader / Runner',
          Target_Capacity: 1,
          Filled_Spots: 0,
          Remaining_Spots: 1,
          Status: 'Open',
          Claimed_By_Org: '',
        });
      });
      shifts.push({
        Shift_ID: padId(),
        Event_Date: eventDate,
        Location: store.name,
        Address: store.address,
        Role_or_Table: 'Partners & Guests',
        Shift_Time: '10:00 AM - 2:00 PM',
        Shift_Type: 'First Responders / Officials',
        Target_Capacity: 4,
        Filled_Spots: 0,
        Remaining_Spots: 4,
        Status: 'Open',
        Claimed_By_Org: '',
      });
    });
  });

  shifts.push(
    {
      Shift_ID: padId(),
      Event_Date: '2027-02-27',
      Location: 'Storage Facility (TBD)',
      Address: 'Farmington / Unionville, CT (TBD)',
      Role_or_Table: 'Pre-Sort Team (2-hr Tentative)',
      Shift_Time: '9:00 AM - 11:00 AM (TBD)',
      Shift_Type: 'Pre-Sort',
      Target_Capacity: 10,
      Filled_Spots: 0,
      Remaining_Spots: 10,
      Status: 'Open',
      Claimed_By_Org: '',
    },
    {
      Shift_ID: padId(),
      Event_Date: '2027-02-27',
      Location: 'Farmington Food Pantry (Tentative)',
      Address: 'Amistad Hall, 75 Main St, Farmington, CT 06032',
      Role_or_Table: 'Pantry Delivery & Unload (2-hr Tentative)',
      Shift_Time: '11:00 AM - 1:00 PM (TBD)',
      Shift_Type: 'Delivery',
      Target_Capacity: 10,
      Filled_Spots: 0,
      Remaining_Spots: 10,
      Status: 'Open',
      Claimed_By_Org: '',
    }
  );

  return shifts;
};

const DEFAULT_ORGS = [
  {
    Organization_Name: 'Scouts BSA Troop 170',
    Category: 'Scouting Group',
    Role_or_Coverage: 'Lead Organizer & Volunteer Support',
    Website_or_Note: 'https://troop170.org',
  },
  {
    Organization_Name: 'Cub Scout Pack 170',
    Category: 'Scouting Group',
    Role_or_Coverage: 'Participating Scouting Unit',
    Website_or_Note: 'https://scoutpack170.org',
  },
];

const FEATURED_HOST_PARTNERS = [
  {
    matchKey: 'stop & shop',
    Organization_Name: 'Stop & Shop (Farmington / Unionville)',
    Category: 'Host Store Partner',
    Role_or_Coverage: 'Hosting storefront donation tables & solicitation (Feb 6, 13 & 20)',
    Website_or_Note: '1799 Farmington Ave, Unionville, CT 06085',
    logoSrc: '/images/food-drive/stop-and-shop.png',
    logoAlt: 'Stop & Shop logo',
    logoBoxClass: 'bg-white border border-gray-200 px-3 py-2',
  },
  {
    matchKey: 'highland park market',
    Organization_Name: 'Highland Park Market (Farmington)',
    Category: 'Host Store Partner',
    Role_or_Coverage: 'Hosting storefront donation tables & solicitation (Feb 6, 13 & 20)',
    Website_or_Note: '204 Main St, Farmington, CT 06032',
    logoSrc: '/images/food-drive/highland-park-market.jpg',
    logoAlt: 'Highland Park Market logo',
    logoBoxClass: 'bg-black border border-gray-800 px-2 py-1.5',
  },
];

const normalizeDateKey = (raw) => {
  if (!raw) return '';
  const str = String(raw).trim();
  const isoPrefix = str.match(/^(\d{4}-\d{2}-\d{2})/);
  if (isoPrefix) return isoPrefix[1];
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return str;
};

const toSafeInt = (val, fallback = 0) => {
  const n = parseInt(val, 10);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

const normalizeShift = (raw, index) => {
  const target = toSafeInt(raw.Target_Capacity, 1);
  const filled = toSafeInt(raw.Filled_Spots, 0);
  const remaining =
    raw.Remaining_Spots !== undefined && raw.Remaining_Spots !== ''
      ? toSafeInt(raw.Remaining_Spots, Math.max(0, target - filled))
      : Math.max(0, target - filled);
  const statusStr = String(raw.Status || (remaining <= 0 ? 'Full' : 'Open')).trim();
  return {
    Shift_ID: String(raw.Shift_ID || `SH-${index + 1}`).trim(),
    Event_Date: normalizeDateKey(raw.Event_Date),
    Location: String(raw.Location || '').trim(),
    Address: String(raw.Address || '').trim(),
    Role_or_Table: String(raw.Role_or_Table || '').trim(),
    Shift_Time: String(raw.Shift_Time || '').trim(),
    Shift_Type: String(raw.Shift_Type || '').trim(),
    Target_Capacity: target,
    Filled_Spots: filled,
    Remaining_Spots: remaining,
    Status: statusStr,
    Claimed_By_Org: String(raw.Claimed_By_Org || '').trim(),
  };
};

const isSafeHttpUrl = (val) => /^https?:\/\//i.test(String(val || '').trim());

const getDateLabel = (key) => {
  const found = EVENT_DATES.find((d) => d.key === key);
  return found ? found.fullLabel : key;
};

export default function FoodDrive() {
  const [shifts, setShifts] = useState(() => buildDefaultShifts());
  const [orgs, setOrgs] = useState(DEFAULT_ORGS);
  const [transportCount, setTransportCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [usingFallback, setUsingFallback] = useState(false);

  // Schedule filters
  const [selectedDate, setSelectedDate] = useState('2027-02-06');
  const [selectedStore, setSelectedStore] = useState('Both Stores');

  // Native <dialog> shift sign-up modal state
  const dialogRef = useRef(null);
  const [activeShift, setActiveShift] = useState(null);
  const [shiftSubmitting, setShiftSubmitting] = useState(false);
  const [shiftSuccess, setShiftSuccess] = useState(false);
  const [shiftError, setShiftError] = useState('');
  const [shiftForm, setShiftForm] = useState({
    submissionType: 'Group / Organization',
    organization: '',
    volunteerCount: 2,
    contactName: '',
    phone: '',
    email: '',
    notes: '',
    publicAck: true,
  });

  // Transport form state
  const [transportSubmitting, setTransportSubmitting] = useState(false);
  const [transportSuccess, setTransportSuccess] = useState(false);
  const [transportError, setTransportError] = useState('');
  const [transportForm, setTransportForm] = useState({
    organization: '',
    contactName: '',
    email: '',
    phone: '',
    vehicleType: VEHICLE_TYPES[0],
    capacity: '',
    availableDates: ['2027-02-06'],
    timeWindow: '',
    routeScope: ROUTE_SCOPES[2],
    notes: '',
    publicAck: true,
  });

  // Partner wall sign-up form state
  const [partnerSubmitting, setPartnerSubmitting] = useState(false);
  const [partnerSuccess, setPartnerSuccess] = useState(false);
  const [partnerError, setPartnerError] = useState('');
  const [partnerForm, setPartnerForm] = useState({
    organization: '',
    category: PARTNER_CATEGORIES[0],
    roleOrCoverage: '',
    contactName: '',
    email: '',
    phone: '',
    websiteOrNote: '',
    publicAck: true,
  });

  const fetchLiveData = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await fetch(FOOD_DRIVE_API_URL, {
        method: 'GET',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!data || data.ok === false) {
        throw new Error('Live schedule unavailable');
      }

      if (Array.isArray(data.shifts) && data.shifts.length > 0) {
        setShifts(data.shifts.map(normalizeShift));
      } else {
        setShifts(buildDefaultShifts());
      }

      if (Array.isArray(data.orgs) && data.orgs.length > 0) {
        setOrgs(data.orgs);
      }

      if (typeof data.transportCount === 'number') {
        setTransportCount(data.transportCount);
      }

      setUsingFallback(false);
    } catch {
      setUsingFallback(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchLiveData(false);
  }, [fetchLiveData]);

  // Synchronize native <dialog> showModal() + Safari light-dismiss fallback
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeShift) {
      if (!dialog.open && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [activeShift]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;

    const handleClose = () => {
      dialog.returnValue = '';
      setActiveShift(null);
      setShiftError('');
      setShiftSuccess(false);
    };

    dialog.addEventListener('close', handleClose);

    // Fallback for browsers without <dialog closedby="any"> (e.g., Safari)
    let cleanupLightDismiss = null;
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      const onPointerDown = (e) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupLightDismiss = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      if (cleanupLightDismiss) cleanupLightDismiss();
    };
  }, []);

  const openShiftModal = (shift) => {
    const isPartnerShift =
      shift.Role_or_Table.toLowerCase().includes('partner') ||
      shift.Shift_Type.toLowerCase().includes('responder');
    const defaultType = isPartnerShift ? 'Partners & Guests' : 'Group / Organization';
    const defaultCount = isPartnerShift
      ? Math.min(2, Math.max(1, shift.Remaining_Spots))
      : Math.max(1, shift.Remaining_Spots);

    setShiftSuccess(false);
    setShiftError('');
    setShiftForm({
      submissionType: defaultType,
      organization: '',
      volunteerCount: defaultCount,
      contactName: '',
      phone: '',
      email: '',
      notes: '',
      publicAck: true,
    });
    setActiveShift(shift);
  };

  const closeShiftModal = () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      dialog.close();
    } else {
      setActiveShift(null);
    }
  };

  const handleShiftTypeChange = (nextType) => {
    if (!activeShift) return;
    const maxSpots = Math.max(1, activeShift.Remaining_Spots);
    setShiftForm((prev) => ({
      ...prev,
      submissionType: nextType,
      volunteerCount:
        nextType === 'Individual'
          ? 1
          : nextType === 'Group / Organization'
            ? maxSpots
            : Math.min(2, maxSpots),
    }));
  };

  const handleShiftSubmit = async (e) => {
    e.preventDefault();
    if (!activeShift || shiftSubmitting) return;

    const needsOrg =
      shiftForm.submissionType === 'Group / Organization' ||
      shiftForm.submissionType === 'Partners & Guests';

    if (needsOrg && !shiftForm.organization.trim()) {
      setShiftError(
        shiftForm.submissionType === 'Partners & Guests'
          ? 'Please enter your agency, department, or office name.'
          : 'Please enter your organization or group name.'
      );
      return;
    }

    const volCount = Math.max(1, Math.min(activeShift.Remaining_Spots, toSafeInt(shiftForm.volunteerCount, 1)));

    const payload = {
      type: 'shift',
      submissionType: shiftForm.submissionType,
      organization: shiftForm.organization.trim(),
      volunteerCount: volCount,
      contactName: shiftForm.contactName.trim(),
      phone: shiftForm.phone.trim(),
      email: shiftForm.email.trim(),
      eventDate: activeShift.Event_Date,
      location: activeShift.Location,
      shiftTime: activeShift.Shift_Time,
      roleOrTable: activeShift.Role_or_Table,
      notes: shiftForm.notes.trim(),
      publicAck: Boolean(shiftForm.publicAck),
    };

    setShiftSubmitting(true);
    setShiftError('');

    try {
      await fetch(FOOD_DRIVE_API_URL, {
        method: 'POST',
        mode: 'no-cors',
        cache: 'no-cache',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      // Optimistically update local shift counts
      setShifts((prev) =>
        prev.map((s) => {
          if (s.Shift_ID !== activeShift.Shift_ID) return s;
          const nextFilled = s.Filled_Spots + volCount;
          const nextRemaining = Math.max(0, s.Target_Capacity - nextFilled);
          return {
            ...s,
            Filled_Spots: nextFilled,
            Remaining_Spots: nextRemaining,
            Status: nextRemaining <= 0 ? 'Full' : 'Open',
            Claimed_By_Org:
              s.Claimed_By_Org ||
              (shiftForm.submissionType === 'Group / Organization' ? shiftForm.organization.trim() : ''),
          };
        })
      );

      setShiftSuccess(true);
      setTimeout(() => {
        fetchLiveData(true);
      }, 2000);
    } catch {
      setShiftError('Unable to reach the sign-up server. Please check your connection or email mattolshefski@gmail.com.');
    } finally {
      setShiftSubmitting(false);
    }
  };

  const toggleTransportDate = (dateKey) => {
    setTransportError('');
    setTransportForm((prev) => {
      const exists = prev.availableDates.includes(dateKey);
      return {
        ...prev,
        availableDates: exists
          ? prev.availableDates.filter((d) => d !== dateKey)
          : [...prev.availableDates, dateKey].sort(),
      };
    });
  };

  const handleTransportSubmit = async (e) => {
    e.preventDefault();
    if (transportSubmitting) return;

    if (transportForm.availableDates.length === 0) {
      setTransportError('Please select at least one available date for transport.');
      return;
    }

    const payload = {
      type: 'transport',
      organization: transportForm.organization.trim(),
      contactName: transportForm.contactName.trim(),
      email: transportForm.email.trim(),
      phone: transportForm.phone.trim(),
      vehicleType: transportForm.vehicleType,
      capacity: transportForm.capacity.trim(),
      availableDates: transportForm.availableDates,
      timeWindow: transportForm.timeWindow.trim(),
      routeScope: transportForm.routeScope,
      notes: transportForm.notes.trim(),
      publicAck: Boolean(transportForm.publicAck),
    };

    setTransportSubmitting(true);
    setTransportError('');

    try {
      await fetch(FOOD_DRIVE_API_URL, {
        method: 'POST',
        mode: 'no-cors',
        cache: 'no-cache',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      setTransportSuccess(true);
      setTransportCount((prev) => prev + 1);
      setTransportForm({
        organization: '',
        contactName: '',
        email: '',
        phone: '',
        vehicleType: VEHICLE_TYPES[0],
        capacity: '',
        availableDates: ['2027-02-06'],
        timeWindow: '',
        routeScope: ROUTE_SCOPES[2],
        notes: '',
        publicAck: true,
      });
      setTimeout(() => {
        fetchLiveData(true);
      }, 2000);
    } catch {
      setTransportError('Unable to submit your vehicle offer right now. Please try again or email mattolshefski@gmail.com.');
    } finally {
      setTransportSubmitting(false);
    }
  };

  const handlePartnerSubmit = async (e) => {
    e.preventDefault();
    if (partnerSubmitting) return;

    const payload = {
      type: 'partner',
      organization: partnerForm.organization.trim(),
      category: partnerForm.category,
      roleOrCoverage: partnerForm.roleOrCoverage.trim(),
      contactName: partnerForm.contactName.trim(),
      email: partnerForm.email.trim(),
      phone: partnerForm.phone.trim(),
      websiteOrNote: partnerForm.websiteOrNote.trim(),
      publicAck: Boolean(partnerForm.publicAck),
    };

    setPartnerSubmitting(true);
    setPartnerError('');

    try {
      await fetch(FOOD_DRIVE_API_URL, {
        method: 'POST',
        mode: 'no-cors',
        cache: 'no-cache',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });

      setPartnerSuccess(true);
      setPartnerForm({
        organization: '',
        category: PARTNER_CATEGORIES[0],
        roleOrCoverage: '',
        contactName: '',
        email: '',
        phone: '',
        websiteOrNote: '',
        publicAck: true,
      });
      setTimeout(() => {
        fetchLiveData(true);
      }, 2000);
    } catch {
      setPartnerError('Unable to submit your partner sign-up right now. Please try again or email mattolshefski@gmail.com.');
    } finally {
      setPartnerSubmitting(false);
    }
  };

  // Filtered shifts grouped by location for the selected date
  const isDeliveryDay = selectedDate === '2027-02-27';

  const dateShifts = useMemo(
    () => shifts.filter((s) => s.Event_Date === selectedDate),
    [shifts, selectedDate]
  );

  const visibleShifts = useMemo(() => {
    if (isDeliveryDay || selectedStore === 'Both Stores') return dateShifts;
    return dateShifts.filter((s) => s.Location === selectedStore);
  }, [dateShifts, isDeliveryDay, selectedStore]);

  const groupedByLocation = useMemo(() => {
    const groups = new Map();
    visibleShifts.forEach((shift) => {
      const key = shift.Location || 'Location TBD';
      if (!groups.has(key)) {
        groups.set(key, {
          location: key,
          address: shift.Address,
          shifts: [],
        });
      }
      groups.get(key).shifts.push(shift);
    });
    return Array.from(groups.values());
  }, [visibleShifts]);

  // Overall stats
  const scheduleStats = useMemo(() => {
    const totalSpots = shifts.reduce((sum, s) => sum + s.Target_Capacity, 0);
    const filledSpots = shifts.reduce((sum, s) => sum + s.Filled_Spots, 0);
    const openShifts = shifts.filter((s) => s.Remaining_Spots > 0 && s.Status.toLowerCase() !== 'full').length;
    return { totalSpots, filledSpots, openShifts, totalShifts: shifts.length };
  }, [shifts]);

  // Participating Partners split into Scouting Units vs Community Orgs (merging confirmed host store partners)
  const { allParticipatingOrgs, scoutingUnits, communityOrgs } = useMemo(() => {
    const matchedFeatured = new Set();
    const enrichedLive = orgs.map((org) => {
      const lowerName = String(org.Organization_Name || '').toLowerCase();
      const matched = FEATURED_HOST_PARTNERS.find((fp) => lowerName.includes(fp.matchKey));
      if (matched) {
        matchedFeatured.add(matched.matchKey);
        return {
          ...org,
          logoSrc: matched.logoSrc,
          logoAlt: matched.logoAlt,
          logoBoxClass: matched.logoBoxClass,
        };
      }
      return org;
    });

    const missingFeatured = FEATURED_HOST_PARTNERS.filter((fp) => !matchedFeatured.has(fp.matchKey));
    const combined = [...enrichedLive, ...missingFeatured];

    const scoutList = [];
    const otherList = [];
    combined.forEach((org) => {
      const cat = String(org.Category || '').toLowerCase();
      if (cat.includes('scout')) {
        scoutList.push(org);
      } else {
        otherList.push(org);
      }
    });
    return {
      allParticipatingOrgs: combined,
      scoutingUnits: scoutList,
      communityOrgs: otherList,
    };
  }, [orgs]);

  const getRoleBadgeClasses = (role) => {
    const lower = role.toLowerCase();
    if (lower.includes('partner') || lower.includes('guest')) {
      return 'bg-amber-50 text-amber-900 border-amber-200';
    }
    if (lower.includes('leader') || lower.includes('runner')) {
      return 'bg-indigo-50 text-indigo-900 border-indigo-200';
    }
    if (lower.includes('pre-sort') || lower.includes('delivery')) {
      return 'bg-emerald-50 text-emerald-900 border-emerald-200';
    }
    return 'bg-blue-50 text-[#1D3A6C] border-blue-200';
  };

  return (
    <div className="bg-gray-50 min-h-screen text-gray-900">
      <style>{`
        dialog.fd-modal:modal {
          overscroll-behavior: contain;
        }
        dialog.fd-modal::backdrop {
          background: rgba(5, 11, 20, 0.78);
          backdrop-filter: blur(4px);
          overflow: hidden;
          overscroll-behavior: contain;
        }
      `}</style>

      {/* TOP EARLY SIGN-UP BANNER */}
      <div className="bg-[#BE1E2D] text-white px-4 py-3 text-center border-b border-red-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs sm:text-sm font-bold tracking-wide">
          <span className="inline-flex items-center space-x-1.5 bg-white text-[#BE1E2D] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-widest">
            <Sparkles size={12} />
            <span>Early Sign-Up Open!</span>
          </span>
          <span>
            Welcoming local organizations, first responders, town &amp; state officials, businesses, and community volunteers.
          </span>
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="relative bg-[#0B0F19] text-white pt-16 pb-20 sm:pt-24 sm:pb-28 px-4 sm:px-8 lg:px-12 overflow-hidden">
        <div className="absolute right-0 top-0 w-[560px] h-[560px] bg-[#BE1E2D] rounded-full blur-[180px] opacity-20 pointer-events-none"></div>
        <div className="absolute left-0 bottom-0 w-[440px] h-[440px] bg-[#1D3A6C] rounded-full blur-[160px] opacity-30 pointer-events-none"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 mb-6 border border-white/10">
            <Heart size={14} className="text-[#BE1E2D] fill-[#BE1E2D]" />
            <span className="text-[10px] font-black tracking-[0.25em] uppercase text-white">
              February 2027 • Farmington &amp; Unionville, CT
            </span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tighter uppercase leading-[0.95] max-w-4xl mb-4">
            Share the Love:<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-gray-200 to-gray-400">
              Farmington Community Food Drive
            </span>
          </h1>

          <p className="text-lg sm:text-2xl text-red-200 italic font-serif mb-8 max-w-2xl">
            &ldquo;With love from our community, for our community&rdquo; &mdash; February 2027
          </p>

          {/* KEY INFO STRIP */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10 max-w-5xl">
            <div className="bg-white/5 border border-white/10 p-5">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-red-400 mb-1.5 flex items-center space-x-1.5">
                <Heart size={12} />
                <span>Benefiting</span>
              </div>
              <p className="font-black text-white text-sm sm:text-base uppercase tracking-tight">
                Farmington Food Pantry
              </p>
              <p className="text-gray-400 text-xs mt-1">
                Amistad Hall, 75 Main St, Farmington, CT 06032
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-5">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-300 mb-1.5 flex items-center space-x-1.5">
                <ShieldCheck size={12} />
                <span>Powered By</span>
              </div>
              <p className="font-black text-white text-sm sm:text-base uppercase tracking-tight">
                Farmington / Unionville Scouting
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-bold">
                <a
                  href="https://troop170.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-white hover:text-red-300 underline underline-offset-4"
                >
                  <span>Troop170.org</span>
                  <ExternalLink size={11} />
                </a>
                <span className="text-gray-600">•</span>
                <a
                  href="https://scoutpack170.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-1 text-white hover:text-blue-300 underline underline-offset-4"
                >
                  <span>ScoutPack170.org</span>
                  <ExternalLink size={11} />
                </a>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 p-5">
              <div className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-300 mb-1.5 flex items-center space-x-1.5">
                <Mail size={12} />
                <span>Questions &amp; Partnerships</span>
              </div>
              <p className="font-black text-white text-sm sm:text-base uppercase tracking-tight">
                Matt Olshefski
              </p>
              <p className="text-gray-400 text-xs mt-0.5">
                Troop Committee Chair, Troop 170
              </p>
              <a
                href="mailto:mattolshefski@gmail.com"
                className="inline-block text-xs font-bold text-emerald-300 hover:text-white underline underline-offset-4 mt-1"
              >
                mattolshefski@gmail.com
              </a>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            <a
              href="#shift-schedule"
              className="px-7 py-4 bg-[#BE1E2D] hover:bg-white hover:text-black text-white font-black text-xs uppercase tracking-[0.2em] transition-colors shadow-lg inline-flex items-center space-x-2"
            >
              <Calendar size={15} />
              <span>Claim a Volunteer Shift</span>
            </a>
            <a
              href="#transport-section"
              className="px-7 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-black text-xs uppercase tracking-[0.2em] transition-colors inline-flex items-center space-x-2"
            >
              <Truck size={15} />
              <span>Offer a Truck / Vehicle</span>
            </a>
            <a
              href="#partners-wall"
              className="px-7 py-4 bg-white/5 hover:bg-white/15 text-gray-200 border border-white/10 font-black text-xs uppercase tracking-[0.2em] transition-colors inline-flex items-center space-x-2"
            >
              <Users size={15} />
              <span>Participating Partners</span>
            </a>
          </div>
        </div>
      </section>

      {/* IMPACT METRICS BAR */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="border-l-4 border-[#BE1E2D] pl-4">
            <div className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight">10,000+ lbs</div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-500 mt-1">
              Community Food Goal
            </p>
          </div>
          <div className="border-l-4 border-[#1D3A6C] pl-4">
            <div className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight">
              {scheduleStats.openShifts} / {scheduleStats.totalShifts}
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-500 mt-1">
              Open Shifts Available
            </p>
          </div>
          <div className="border-l-4 border-emerald-600 pl-4">
            <div className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight">
              {allParticipatingOrgs.length}
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-500 mt-1">
              Participating Groups
            </p>
          </div>
          <div className="border-l-4 border-amber-500 pl-4">
            <div className="text-2xl sm:text-4xl font-black text-gray-900 tracking-tight">
              {transportCount}
            </div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gray-500 mt-1">
              Transport Vehicles Offered
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 1: SCHEDULE & SHIFT SIGN-UP */}
      <section id="shift-schedule" className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#BE1E2D] block mb-2">
              Step 1 • February 2027 Schedule
            </span>
            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter text-gray-900 leading-none">
              Volunteer &amp; Group Shifts
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-3 max-w-2xl">
              Organizations can claim an entire storefront table or shift, and individuals, first responders, and town/state officials can sign up directly below.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {usingFallback && (
              <span className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-bold uppercase tracking-wider">
                <AlertCircle size={13} />
                <span>Offline Schedule Preview</span>
              </span>
            )}
            <button
              type="button"
              onClick={() => fetchLiveData(true)}
              disabled={refreshing}
              className="inline-flex items-center space-x-2 px-4 py-2.5 bg-white hover:bg-gray-100 border border-gray-300 text-gray-800 text-[10px] font-black uppercase tracking-widest transition-colors disabled:opacity-60"
            >
              <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
              <span>{refreshing ? 'Syncing...' : 'Refresh Availability'}</span>
            </button>
          </div>
        </div>

        {/* DATE FILTER TABS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6" role="tablist" aria-label="Food drive dates">
          {EVENT_DATES.map((d) => {
            const isSelected = selectedDate === d.key;
            const dayOpenCount = shifts.filter(
              (s) => s.Event_Date === d.key && s.Remaining_Spots > 0 && s.Status.toLowerCase() !== 'full'
            ).length;
            return (
              <button
                key={d.key}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedDate(d.key)}
                className={`p-4 text-left border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3A6C] ${
                  isSelected
                    ? 'bg-[#050B14] text-white border-[#BE1E2D] shadow-lg'
                    : 'bg-white text-gray-900 border-gray-200 hover:border-gray-400'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-lg sm:text-xl font-black uppercase tracking-tight">{d.shortLabel}</span>
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 ${
                      isSelected ? 'bg-[#BE1E2D] text-white' : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {dayOpenCount} Open
                  </span>
                </div>
                <div className={`text-xs font-bold mt-1 ${isSelected ? 'text-gray-300' : 'text-gray-500'}`}>
                  {d.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* STORE FILTER (HIDDEN ON FEB 27) */}
        {!isDeliveryDay && (
          <div className="flex flex-wrap items-center gap-2 mb-8 bg-white p-3 border border-gray-200">
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-500 px-2">
              Store Filter:
            </span>
            {['Both Stores', ...STORE_LOCATIONS.map((s) => s.name)].map((storeOpt) => {
              const active = selectedStore === storeOpt;
              return (
                <button
                  key={storeOpt}
                  type="button"
                  onClick={() => setSelectedStore(storeOpt)}
                  className={`px-4 py-2 text-xs font-black uppercase tracking-wider transition-colors ${
                    active
                      ? 'bg-[#1D3A6C] text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {storeOpt}
                </button>
              );
            })}
          </div>
        )}

        {/* FEB 27 TENTATIVE BANNER */}
        {isDeliveryDay && (
          <div className="mb-8 bg-emerald-50 border-l-4 border-emerald-700 p-5 flex items-start space-x-3">
            <Calendar size={20} className="text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-emerald-950">
                Pre-Sort &amp; Delivery Day — Saturday, Feb 27, 2027 (9:00 AM – 1:00 PM Tentative)
              </h3>
              <p className="text-xs sm:text-sm text-emerald-900 mt-1">
                Exact storage facility location and shift times will be confirmed with registered volunteers ahead of delivery weekend.
              </p>
            </div>
          </div>
        )}

        {/* LOADING STATE */}
        {loading ? (
          <div className="bg-white border border-gray-200 p-12 text-center shadow-sm">
            <RefreshCw size={26} className="mx-auto text-[#1D3A6C] animate-spin mb-3" />
            <p className="text-xs font-black uppercase tracking-widest text-gray-600">
              Loading Live Shift Availability...
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {groupedByLocation.map((group) => (
              <div key={group.location} className="bg-white border border-gray-200 shadow-md overflow-hidden">
                <div className="bg-[#050B14] text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight">
                      {group.location}
                    </h3>
                    {group.address && (
                      <p className="text-gray-300 text-xs sm:text-sm flex items-center space-x-1.5 mt-1">
                        <MapPin size={13} className="text-[#BE1E2D] shrink-0" />
                        <span>{group.address}</span>
                      </p>
                    )}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                    {getDateLabel(selectedDate)}
                  </div>
                </div>

                <div className="p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {group.shifts.map((shift) => {
                    const isFull = shift.Remaining_Spots <= 0 || shift.Status.toLowerCase() === 'full';
                    const fillPct =
                      shift.Target_Capacity > 0
                        ? Math.min(100, Math.round((shift.Filled_Spots / shift.Target_Capacity) * 100))
                        : 0;

                    return (
                      <div
                        key={shift.Shift_ID}
                        className={`border p-5 flex flex-col justify-between transition-all ${
                          isFull
                            ? 'bg-gray-50 border-gray-200 opacity-75'
                            : 'bg-white border-gray-200 hover:border-[#1D3A6C] hover:shadow-md'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2 mb-3">
                            <span
                              className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 border ${getRoleBadgeClasses(
                                shift.Role_or_Table
                              )}`}
                            >
                              {shift.Role_or_Table}
                            </span>
                            <span
                              className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 ${
                                isFull
                                  ? 'bg-gray-200 text-gray-600'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {isFull ? 'Filled' : `${shift.Remaining_Spots} Open`}
                            </span>
                          </div>

                          <div className="flex items-center space-x-2 text-gray-900 font-black text-sm sm:text-base mb-1">
                            <Clock size={15} className="text-[#BE1E2D] shrink-0" />
                            <span>{shift.Shift_Time}</span>
                          </div>

                          <p className="text-xs text-gray-500 mb-3">
                            {shift.Shift_Type || 'Volunteer Shift'} • Target capacity: {shift.Target_Capacity}
                          </p>

                          {shift.Claimed_By_Org && (
                            <p className="text-xs font-bold text-[#1D3A6C] bg-blue-50 px-2.5 py-1 mb-3">
                              Claimed by: {shift.Claimed_By_Org}
                            </p>
                          )}

                          {/* CAPACITY BAR */}
                          <div className="mb-4">
                            <div className="flex justify-between text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                              <span>
                                {shift.Filled_Spots} / {shift.Target_Capacity} Filled
                              </span>
                              <span>{fillPct}%</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-100 overflow-hidden">
                              <div
                                className={`h-full transition-all ${isFull ? 'bg-gray-400' : 'bg-[#BE1E2D]'}`}
                                style={{ width: `${fillPct}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isFull}
                          onClick={() => openShiftModal(shift)}
                          className={`w-full py-3 text-xs font-black uppercase tracking-[0.18em] transition-colors ${
                            isFull
                              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                              : 'bg-[#1D3A6C] hover:bg-[#BE1E2D] text-white'
                          }`}
                        >
                          {isFull ? 'Shift Filled' : 'Sign Up / Claim Shift'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 2: BOX TRUCK & VEHICLE TRANSPORT */}
      <section id="transport-section" className="bg-[#050B14] text-white py-16 sm:py-24 px-4 sm:px-8 lg:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT INFO COLUMN */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-amber-500/20 border border-amber-400/40 px-3 py-1">
              <Truck size={14} className="text-amber-400" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-300">
                Heavy Logistics Support
              </span>
            </div>

            <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter leading-none">
              Box Truck &amp; Vehicle Transport
            </h2>

            <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
              Moving our <strong className="text-white">10,000+ lb community food goal</strong> takes dependable wheels! We are looking for local businesses, contractors, civic partners, and families willing to lend a commercial vehicle, cargo van, pickup truck, or large SUV.
            </p>

            <div className="space-y-4 pt-2">
              <div className="bg-white/5 border border-white/10 p-4">
                <div className="text-xs font-black uppercase tracking-wider text-amber-300 mb-1">
                  Store-to-Storage Daytime Runs
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  <strong>Feb 6, Feb 13 &amp; Feb 20 (9:00 AM – 3:30 PM):</strong> Periodic pickups from Stop &amp; Shop #686 (Unionville) and Highland Park Market (Farmington) to our local staging area.
                </p>
              </div>
              <div className="bg-white/5 border border-white/10 p-4">
                <div className="text-xs font-black uppercase tracking-wider text-emerald-300 mb-1">
                  Final Storage-to-Pantry Delivery
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  <strong>Saturday, Feb 27 (9:00 AM – 1:00 PM Tentative):</strong> Bulk haul from storage to Farmington Food Pantry (Amistad Hall, 75 Main St). Box trucks with liftgates are especially helpful!
                </p>
              </div>
            </div>

            <div className="pt-2 text-xs text-gray-400">
              Have a fleet or custom scheduling question? Email{' '}
              <a href="mailto:mattolshefski@gmail.com" className="text-white underline font-bold">
                Matt Olshefski (mattolshefski@gmail.com)
              </a>
              .
            </div>
          </div>

          {/* RIGHT TRANSPORT FORM */}
          <div className="lg:col-span-7 bg-white text-gray-900 p-6 sm:p-10 shadow-2xl border-t-4 border-[#BE1E2D]">
            <h3 id="transport-form-heading" className="text-xl sm:text-2xl font-black uppercase tracking-tight text-gray-900 mb-2">
              Offer a Vehicle or Box Truck
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-6">
              Fill out the form below and our logistics coordinator will follow up to confirm run times and loading help.
            </p>

            {transportSuccess && (
              <div
                role="status"
                aria-live="polite"
                className="mb-6 bg-emerald-50 border-l-4 border-emerald-600 p-4 flex items-start space-x-3"
              >
                <CheckCircle size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-black uppercase tracking-wider text-emerald-950">
                    Transport Offer Received — Thank You!
                  </p>
                  <p className="text-xs text-emerald-800 mt-1">
                    Our Farmington/Unionville Scouting logistics team has logged your vehicle offer and will confirm details ahead of February 2027.
                  </p>
                </div>
              </div>
            )}

            {transportError && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-6 bg-red-50 border-l-4 border-[#BE1E2D] p-4 text-xs font-bold text-red-900"
              >
                {transportError}
              </div>
            )}

            <form
              onSubmit={handleTransportSubmit}
              aria-labelledby="transport-form-heading"
              className="space-y-5"
            >
              <fieldset>
                <legend className="text-[11px] font-black uppercase tracking-widest text-gray-700 mb-2">
                  Vehicle Type <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {VEHICLE_TYPES.map((vt) => {
                    const id = `vt-${vt.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
                    const checked = transportForm.vehicleType === vt;
                    return (
                      <label
                        key={vt}
                        htmlFor={id}
                        className={`flex items-center space-x-3 p-3 border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-blue-50 border-[#1D3A6C] text-[#1D3A6C]'
                            : 'bg-gray-50 border-gray-300 text-gray-800 hover:border-gray-400'
                        }`}
                      >
                        <input
                          id={id}
                          type="radio"
                          name="vehicleType"
                          value={vt}
                          checked={checked}
                          onChange={(e) =>
                            setTransportForm((prev) => ({ ...prev, vehicleType: e.target.value }))
                          }
                          className="w-4 h-4 accent-[#1D3A6C] shrink-0"
                        />
                        <span className="text-xs font-bold">{vt}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tr-org" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                    Organization / Business
                  </label>
                  <input
                    id="tr-org"
                    name="organization"
                    type="text"
                    autoComplete="organization"
                    value={transportForm.organization}
                    onChange={(e) => setTransportForm((prev) => ({ ...prev, organization: e.target.value }))}
                    placeholder="Company, Civic Group, or Personal"
                    className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-name" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                    Contact Name <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                  </label>
                  <input
                    id="tr-name"
                    name="contactName"
                    type="text"
                    required
                    autoComplete="name"
                    value={transportForm.contactName}
                    onChange={(e) => setTransportForm((prev) => ({ ...prev, contactName: e.target.value }))}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tr-email" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                    Email <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                  </label>
                  <input
                    id="tr-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    value={transportForm.email}
                    onChange={(e) => setTransportForm((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-phone" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                    Phone <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                  </label>
                  <input
                    id="tr-phone"
                    name="phone"
                    type="tel"
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    value={transportForm.phone}
                    onChange={(e) => setTransportForm((prev) => ({ ...prev, phone: e.target.value }))}
                    placeholder="(860) 555-0199"
                    className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="tr-capacity" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                    Estimated Capacity / Liftgate
                  </label>
                  <input
                    id="tr-capacity"
                    name="capacity"
                    type="text"
                    value={transportForm.capacity}
                    onChange={(e) => setTransportForm((prev) => ({ ...prev, capacity: e.target.value }))}
                    placeholder="e.g. 16 ft box w/ liftgate, ~2,500 lbs"
                    className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                  />
                </div>
                <div>
                  <label htmlFor="tr-window" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                    Preferred Time Window
                  </label>
                  <input
                    id="tr-window"
                    name="timeWindow"
                    type="text"
                    value={transportForm.timeWindow}
                    onChange={(e) => setTransportForm((prev) => ({ ...prev, timeWindow: e.target.value }))}
                    placeholder="e.g. 11:00 AM - 3:30 PM or Flexible"
                    className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                  />
                </div>
              </div>

              <fieldset>
                <legend className="text-[11px] font-black uppercase tracking-widest text-gray-700 mb-2">
                  Available Dates <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {EVENT_DATES.map((d) => {
                    const checked = transportForm.availableDates.includes(d.key);
                    const id = `tr-date-${d.key}`;
                    return (
                      <label
                        key={d.key}
                        htmlFor={id}
                        className={`flex items-center space-x-2 p-3 border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-emerald-50 border-emerald-700 text-emerald-950'
                            : 'bg-gray-50 border-gray-300 text-gray-700 hover:border-gray-400'
                        }`}
                      >
                        <input
                          id={id}
                          type="checkbox"
                          name="availableDates"
                          value={d.key}
                          checked={checked}
                          onChange={() => toggleTransportDate(d.key)}
                          className="w-4 h-4 accent-emerald-700 shrink-0"
                        />
                        <span className="text-xs font-bold">{d.shortLabel}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-[11px] font-black uppercase tracking-widest text-gray-700 mb-2">
                  Route Scope
                </legend>
                <div className="space-y-2">
                  {ROUTE_SCOPES.map((scope) => {
                    const id = `tr-scope-${scope.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
                    const checked = transportForm.routeScope === scope;
                    return (
                      <label
                        key={scope}
                        htmlFor={id}
                        className={`flex items-center space-x-3 p-3 border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-blue-50 border-[#1D3A6C] text-[#1D3A6C]'
                            : 'bg-gray-50 border-gray-300 text-gray-800 hover:border-gray-400'
                        }`}
                      >
                        <input
                          id={id}
                          type="radio"
                          name="routeScope"
                          value={scope}
                          checked={checked}
                          onChange={(e) => setTransportForm((prev) => ({ ...prev, routeScope: e.target.value }))}
                          className="w-4 h-4 accent-[#1D3A6C] shrink-0"
                        />
                        <span className="text-xs font-bold">{scope}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="tr-notes" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                  Additional Notes (Driver Included, Hand Trucks, etc.)
                </label>
                <textarea
                  id="tr-notes"
                  name="notes"
                  rows={3}
                  value={transportForm.notes}
                  onChange={(e) => setTransportForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any helpful vehicle details, ramp/liftgate availability, or loading requirements..."
                  className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                />
              </div>

              <label htmlFor="tr-ack" className="flex items-start space-x-3 cursor-pointer pt-1">
                <input
                  id="tr-ack"
                  name="publicAck"
                  type="checkbox"
                  checked={transportForm.publicAck}
                  onChange={(e) => setTransportForm((prev) => ({ ...prev, publicAck: e.target.checked }))}
                  className="w-4 h-4 mt-0.5 accent-[#1D3A6C] shrink-0"
                />
                <span className="text-xs text-gray-700 leading-relaxed">
                  You may publicly recognize my organization/business on the Participating Partners Wall.
                </span>
              </label>

              <button
                type="submit"
                disabled={transportSubmitting}
                className="w-full py-4 bg-[#BE1E2D] hover:bg-black disabled:opacity-60 text-white font-black text-xs uppercase tracking-[0.2em] transition-colors shadow-lg inline-flex items-center justify-center space-x-2"
              >
                <Send size={15} />
                <span>{transportSubmitting ? 'Submitting Offer...' : 'Submit Vehicle & Transport Offer'}</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* SECTION 3: PARTICIPATING PARTNERS WALL */}
      <section id="partners-wall" className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-16 sm:py-24">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[#1D3A6C] block mb-2">
            Together for Farmington
          </span>
          <h2 className="text-3xl sm:text-5xl font-black uppercase tracking-tighter text-gray-900 mb-3">
            Participating Partners Wall
          </h2>
          <p className="text-gray-600 text-sm sm:text-base">
            Thank you to the Scouting units, civic organizations, first responders, local businesses, and community leaders uniting to stock the Farmington Food Pantry.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LIST 1: FARMINGTON & UNIONVILLE SCOUTING UNITS */}
          <div className="bg-white border-t-4 border-[#1D3A6C] shadow-md p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-50 text-[#1D3A6C] flex items-center justify-center shrink-0">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-gray-900">
                    Farmington &amp; Unionville Scouting Units
                  </h3>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    {scoutingUnits.length} Active Unit{scoutingUnits.length === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
            </div>

            {scoutingUnits.length === 0 ? (
              <p className="text-sm text-gray-500">Scouting units participating will be listed here.</p>
            ) : (
              <ul className="space-y-3">
                {scoutingUnits.map((org, idx) => (
                  <li
                    key={`${org.Organization_Name}-${idx}`}
                    className="p-4 bg-gray-50 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="font-black text-gray-900 text-sm sm:text-base">
                        {org.Organization_Name}
                      </div>
                      {org.Role_or_Coverage && (
                        <div className="text-xs text-gray-600 mt-0.5">{org.Role_or_Coverage}</div>
                      )}
                    </div>
                    {org.Website_or_Note && (
                      isSafeHttpUrl(org.Website_or_Note) ? (
                        <a
                          href={org.Website_or_Note}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-1 text-xs font-black uppercase tracking-wider text-[#1D3A6C] hover:text-[#BE1E2D] shrink-0"
                        >
                          <span>Visit Site</span>
                          <ExternalLink size={12} />
                        </a>
                      ) : (
                        <span className="text-xs text-gray-500 italic">{org.Website_or_Note}</span>
                      )
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* LIST 2: COMMUNITY ORGANIZATIONS, FIRST RESPONDERS & SPONSORS */}
          <div className="bg-white border-t-4 border-[#BE1E2D] shadow-md p-6 sm:p-8">
            <div className="flex items-center justify-between gap-3 pb-4 mb-5 border-b border-gray-100">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-red-50 text-[#BE1E2D] flex items-center justify-center shrink-0">
                  <Building2 size={20} />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-black uppercase tracking-tight text-gray-900">
                    Community Organizations, First Responders &amp; Sponsors
                  </h3>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                    {communityOrgs.length} Partner{communityOrgs.length === 1 ? '' : 's'} Confirmed
                  </p>
                </div>
              </div>
            </div>

            {communityOrgs.length === 0 ? (
              <div className="p-6 bg-red-50/50 border border-red-100 text-center">
                <Heart size={24} className="mx-auto text-[#BE1E2D] mb-2" />
                <p className="text-sm font-black uppercase tracking-tight text-gray-900 mb-1">
                  Early Sign-Up Just Opened!
                </p>
                <p className="text-xs text-gray-600 leading-relaxed mb-4">
                  Claim a storefront table, schedule a Partners &amp; Guests appearance, or offer a transport vehicle above to see your organization featured here.
                </p>
                <a
                  href="#shift-schedule"
                  className="inline-block px-4 py-2 bg-[#BE1E2D] hover:bg-black text-white text-[10px] font-black uppercase tracking-widest transition-colors"
                >
                  Sign Up Your Organization
                </a>
              </div>
            ) : (
              <ul className="space-y-3">
                {communityOrgs.map((org, idx) => (
                  <li
                    key={`${org.Organization_Name}-${idx}`}
                    className="p-4 bg-gray-50 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
                      {org.logoSrc && (
                        <div className={`w-36 h-16 flex items-center justify-center shrink-0 ${org.logoBoxClass || 'bg-white border border-gray-200 p-2'}`}>
                          <img
                            src={org.logoSrc}
                            alt={org.logoAlt || org.Organization_Name}
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-black text-gray-900 text-sm sm:text-base">
                            {org.Organization_Name}
                          </span>
                          {org.Category && (
                            <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-red-100 text-[#BE1E2D]">
                              {org.Category}
                            </span>
                          )}
                        </div>
                        {org.Role_or_Coverage && (
                          <div className="text-xs text-gray-600 mt-1">{org.Role_or_Coverage}</div>
                        )}
                        {org.Website_or_Note && !isSafeHttpUrl(org.Website_or_Note) && (
                          <div className="text-[11px] text-gray-500 mt-1 flex items-center space-x-1">
                            <MapPin size={11} className="text-[#BE1E2D] shrink-0" />
                            <span>{org.Website_or_Note}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {org.Website_or_Note && isSafeHttpUrl(org.Website_or_Note) && (
                      <a
                        href={org.Website_or_Note}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-xs font-black uppercase tracking-wider text-[#1D3A6C] hover:text-[#BE1E2D] shrink-0"
                      >
                        <span>Visit Site</span>
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* BECOME A PARTICIPATING PARTNER SIGN-UP FORM */}
        <div id="partner-signup" className="mt-10 bg-white border-t-4 border-[#1D3A6C] shadow-xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-4">
              <div className="inline-flex items-center space-x-2 bg-red-50 border border-red-200 px-3 py-1 text-[#BE1E2D]">
                <Heart size={13} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Join the Coalition</span>
              </div>
              <h3 id="partner-form-heading" className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-gray-900 leading-tight">
                Become a Participating Partner
              </h3>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                Local businesses, civic clubs, faith communities, schools, Scout units, first responders, and sponsors can register below to join the <strong>Share the Love</strong> drive—whether you are hosting a collection bin, co-promoting, sponsoring supplies, or fielding volunteers.
              </p>
              <div className="bg-gray-50 border border-gray-200 p-4 text-xs text-gray-600 space-y-1">
                <p className="font-black uppercase tracking-wider text-gray-900 text-[10px]">
                  How Partner Recognition Works
                </p>
                <p>
                  Submissions go directly to our Troop 170 organizer spreadsheet. Once confirmed, approved partners are featured right above on the Participating Partners Wall.
                </p>
              </div>
            </div>

            <div className="lg:col-span-8">
              {partnerSuccess && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-6 bg-emerald-50 border-l-4 border-emerald-600 p-4 flex items-start space-x-3"
                >
                  <CheckCircle size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-black uppercase tracking-wider text-emerald-950">
                      Partner Sign-Up Submitted — Thank You!
                    </p>
                    <p className="text-xs text-emerald-800 mt-1">
                      We&apos;ve recorded your organization in our Food Drive partner sheet. Matt Olshefski or a Troop 170 coordinator will follow up shortly, and approved partners will appear on the wall above.
                    </p>
                  </div>
                </div>
              )}

              {partnerError && (
                <div
                  role="alert"
                  aria-live="assertive"
                  className="mb-6 bg-red-50 border-l-4 border-[#BE1E2D] p-4 text-xs font-bold text-red-900"
                >
                  {partnerError}
                </div>
              )}

              <form
                onSubmit={handlePartnerSubmit}
                aria-labelledby="partner-form-heading"
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="pt-org" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                      Organization / Business Name <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                    </label>
                    <input
                      id="pt-org"
                      name="organization"
                      type="text"
                      required
                      autoComplete="organization"
                      value={partnerForm.organization}
                      onChange={(e) => setPartnerForm((prev) => ({ ...prev, organization: e.target.value }))}
                      placeholder="e.g. Farmington Rotary, Local Business, Pack / Troop"
                      className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pt-role" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                      How Would You Like to Participate? <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                    </label>
                    <input
                      id="pt-role"
                      name="roleOrCoverage"
                      type="text"
                      required
                      value={partnerForm.roleOrCoverage}
                      onChange={(e) => setPartnerForm((prev) => ({ ...prev, roleOrCoverage: e.target.value }))}
                      placeholder="e.g. Storefront table, collection bin, food sponsor, volunteers"
                      className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                    />
                  </div>
                </div>

                <fieldset>
                  <legend className="text-[11px] font-black uppercase tracking-widest text-gray-700 mb-2">
                    Partner Category <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {PARTNER_CATEGORIES.map((cat) => {
                      const id = `pt-cat-${cat.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
                      const checked = partnerForm.category === cat;
                      return (
                        <label
                          key={cat}
                          htmlFor={id}
                          className={`flex items-center space-x-2.5 p-3 border cursor-pointer transition-colors ${
                            checked
                              ? 'bg-blue-50 border-[#1D3A6C] text-[#1D3A6C]'
                              : 'bg-gray-50 border-gray-300 text-gray-800 hover:border-gray-400'
                          }`}
                        >
                          <input
                            id={id}
                            type="radio"
                            name="partnerCategory"
                            value={cat}
                            checked={checked}
                            onChange={(e) => setPartnerForm((prev) => ({ ...prev, category: e.target.value }))}
                            className="w-4 h-4 accent-[#1D3A6C] shrink-0"
                          />
                          <span className="text-xs font-bold leading-snug">{cat}</span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="pt-name" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                      Primary Contact Name <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                    </label>
                    <input
                      id="pt-name"
                      name="contactName"
                      type="text"
                      required
                      autoComplete="name"
                      value={partnerForm.contactName}
                      onChange={(e) => setPartnerForm((prev) => ({ ...prev, contactName: e.target.value }))}
                      placeholder="Full name"
                      className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pt-email" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                      Email <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                    </label>
                    <input
                      id="pt-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck={false}
                      value={partnerForm.email}
                      onChange={(e) => setPartnerForm((prev) => ({ ...prev, email: e.target.value }))}
                      placeholder="you@example.com"
                      className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                    />
                  </div>
                  <div>
                    <label htmlFor="pt-phone" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                      Phone <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                    </label>
                    <input
                      id="pt-phone"
                      name="phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      inputMode="tel"
                      value={partnerForm.phone}
                      onChange={(e) => setPartnerForm((prev) => ({ ...prev, phone: e.target.value }))}
                      placeholder="(860) 555-0199"
                      className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="pt-web" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                    Website URL or Brief Note (Optional)
                  </label>
                  <input
                    id="pt-web"
                    name="websiteOrNote"
                    type="text"
                    autoCapitalize="none"
                    autoCorrect="off"
                    value={partnerForm.websiteOrNote}
                    onChange={(e) => setPartnerForm((prev) => ({ ...prev, websiteOrNote: e.target.value }))}
                    placeholder="https://yourorganization.org or a short note about your support"
                    className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                  />
                </div>

                <label htmlFor="pt-ack" className="flex items-start space-x-3 cursor-pointer">
                  <input
                    id="pt-ack"
                    name="publicAck"
                    type="checkbox"
                    checked={partnerForm.publicAck}
                    onChange={(e) => setPartnerForm((prev) => ({ ...prev, publicAck: e.target.checked }))}
                    className="w-4 h-4 mt-0.5 accent-[#1D3A6C] shrink-0"
                  />
                  <span className="text-xs text-gray-700 leading-relaxed">
                    Display our organization on the Participating Partners Wall once approved by Troop 170.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={partnerSubmitting}
                  className="w-full sm:w-auto px-8 py-4 bg-[#1D3A6C] hover:bg-[#BE1E2D] disabled:opacity-60 text-white font-black text-xs uppercase tracking-[0.2em] transition-colors shadow-lg inline-flex items-center justify-center space-x-2"
                >
                  <Send size={15} />
                  <span>{partnerSubmitting ? 'Submitting Partner Sign-Up...' : 'Register as a Participating Partner'}</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* NATIVE MODAL <dialog> FOR SHIFT SIGN-UP */}
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="shift-modal-title"
        className="fd-modal m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-y-auto p-0 bg-white text-gray-900 shadow-2xl border-t-4 border-[#BE1E2D]"
      >
        {activeShift && (
          <div>
            <div className="bg-[#050B14] text-white px-6 py-5 flex items-start justify-between gap-4 sticky top-0 z-10">
              <div>
                <div className="text-[10px] font-black uppercase tracking-[0.2em] text-red-400 mb-1">
                  {getDateLabel(activeShift.Event_Date)} • {activeShift.Shift_Time}
                </div>
                <h1 id="shift-modal-title" className="text-xl sm:text-2xl font-black uppercase tracking-tight">
                  {activeShift.Role_or_Table}
                </h1>
                <p className="text-xs text-gray-300 mt-1">
                  {activeShift.Location}
                  {activeShift.Address ? ` — ${activeShift.Address}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={closeShiftModal}
                aria-label="Close sign-up dialog"
                className="p-2 text-gray-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {shiftSuccess ? (
                <div role="status" aria-live="polite" className="text-center py-6 space-y-4">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle size={30} />
                  </div>
                  <h2 className="text-2xl font-black uppercase tracking-tight text-gray-900">
                    You&apos;re Signed Up!
                  </h2>
                  <p className="text-sm text-gray-600 max-w-md mx-auto">
                    Thank you for supporting the <strong>Share the Love: Farmington Community Food Drive</strong>. Your shift at{' '}
                    <strong>{activeShift.Location}</strong> on <strong>{getDateLabel(activeShift.Event_Date)}</strong> ({activeShift.Shift_Time}) has been submitted.
                  </p>
                  <button
                    type="button"
                    onClick={closeShiftModal}
                    className="px-6 py-3 bg-[#1D3A6C] hover:bg-black text-white text-xs font-black uppercase tracking-widest transition-colors"
                  >
                    Return to Schedule
                  </button>
                </div>
              ) : (
                <form onSubmit={handleShiftSubmit} className="space-y-5">
                  <div className="bg-blue-50 border border-blue-200 px-4 py-3 text-xs text-[#1D3A6C] font-bold flex items-center justify-between">
                    <span>Remaining Open Spots:</span>
                    <span className="text-sm font-black">{activeShift.Remaining_Spots} of {activeShift.Target_Capacity}</span>
                  </div>

                  {shiftError && (
                    <div role="alert" aria-live="assertive" className="bg-red-50 border-l-4 border-[#BE1E2D] p-3.5 text-xs font-bold text-red-900">
                      {shiftError}
                    </div>
                  )}

                  <fieldset>
                    <legend className="text-[11px] font-black uppercase tracking-widest text-gray-700 mb-2">
                      How are you signing up? <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                    </legend>
                    <div className="space-y-2">
                      {SUBMISSION_TYPES.map((opt) => {
                        const id = `sub-type-${opt.value.replace(/[^a-z0-9]/gi, '-').toLowerCase()}`;
                        const checked = shiftForm.submissionType === opt.value;
                        return (
                          <label
                            key={opt.value}
                            htmlFor={id}
                            className={`flex items-start space-x-3 p-3.5 border cursor-pointer transition-colors ${
                              checked
                                ? 'bg-blue-50 border-[#1D3A6C]'
                                : 'bg-gray-50 border-gray-300 hover:border-gray-400'
                            }`}
                          >
                            <input
                              id={id}
                              type="radio"
                              name="submissionType"
                              value={opt.value}
                              checked={checked}
                              onChange={() => handleShiftTypeChange(opt.value)}
                              className="w-4 h-4 mt-0.5 accent-[#1D3A6C] shrink-0"
                            />
                            <span>
                              <span className="block text-xs font-black uppercase tracking-wider text-gray-900">
                                {opt.title}
                              </span>
                              <span className="block text-xs text-gray-600 mt-0.5">{opt.desc}</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </fieldset>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                    <div className="sm:col-span-8">
                      <label htmlFor="sh-org" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                        {shiftForm.submissionType === 'Partners & Guests'
                          ? 'Agency / Department / Office'
                          : shiftForm.submissionType === 'Group / Organization'
                            ? 'Organization / Group Name'
                            : 'Organization / Affiliation (Optional)'}
                        {shiftForm.submissionType !== 'Individual' && (
                          <span aria-hidden="true" className="text-[#BE1E2D]"> *</span>
                        )}
                      </label>
                      <input
                        id="sh-org"
                        name="organization"
                        type="text"
                        autoFocus
                        required={shiftForm.submissionType !== 'Individual'}
                        autoComplete="organization"
                        value={shiftForm.organization}
                        onChange={(e) => {
                          setShiftError('');
                          setShiftForm((prev) => ({ ...prev, organization: e.target.value }));
                        }}
                        placeholder={
                          shiftForm.submissionType === 'Partners & Guests'
                            ? 'e.g. Farmington Police Dept, Town Council'
                            : 'e.g. Rotary Club, Local Business, Scout Unit'
                        }
                        className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <label htmlFor="sh-count" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                        # Volunteers <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                      </label>
                      <input
                        id="sh-count"
                        name="volunteerCount"
                        type="number"
                        min={1}
                        max={Math.max(1, activeShift.Remaining_Spots)}
                        required
                        inputMode="numeric"
                        value={shiftForm.volunteerCount}
                        onChange={(e) =>
                          setShiftForm((prev) => ({ ...prev, volunteerCount: e.target.value }))
                        }
                        className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-black text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sh-name" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                      Primary Contact Name <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                    </label>
                    <input
                      id="sh-name"
                      name="contactName"
                      type="text"
                      required
                      autoComplete="name"
                      value={shiftForm.contactName}
                      onChange={(e) => setShiftForm((prev) => ({ ...prev, contactName: e.target.value }))}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="sh-phone" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                        Phone <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                      </label>
                      <input
                        id="sh-phone"
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        inputMode="tel"
                        value={shiftForm.phone}
                        onChange={(e) => setShiftForm((prev) => ({ ...prev, phone: e.target.value }))}
                        placeholder="(860) 555-0199"
                        className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                      />
                    </div>
                    <div>
                      <label htmlFor="sh-email" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                        Email <span aria-hidden="true" className="text-[#BE1E2D]">*</span>
                      </label>
                      <input
                        id="sh-email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        value={shiftForm.email}
                        onChange={(e) => setShiftForm((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="you@example.com"
                        className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sh-notes" className="block text-[11px] font-black uppercase tracking-widest text-gray-700 mb-1.5">
                      Notes (Optional)
                    </label>
                    <textarea
                      id="sh-notes"
                      name="notes"
                      rows={2}
                      value={shiftForm.notes}
                      onChange={(e) => setShiftForm((prev) => ({ ...prev, notes: e.target.value }))}
                      placeholder="Additional volunteers, arrival notes, youth/adult mix, etc."
                      className="w-full px-3.5 py-3 bg-gray-50 border border-gray-300 text-base sm:text-sm font-medium text-gray-900 focus:border-[#1D3A6C] focus-visible:outline-2 focus-visible:outline-[#1D3A6C]"
                    />
                  </div>

                  <label htmlFor="sh-ack" className="flex items-start space-x-3 cursor-pointer">
                    <input
                      id="sh-ack"
                      name="publicAck"
                      type="checkbox"
                      checked={shiftForm.publicAck}
                      onChange={(e) => setShiftForm((prev) => ({ ...prev, publicAck: e.target.checked }))}
                      className="w-4 h-4 mt-0.5 accent-[#1D3A6C] shrink-0"
                    />
                    <span className="text-xs text-gray-700 leading-relaxed">
                      You may publicly recognize my organization on the Participating Partners Wall.
                    </span>
                  </label>

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2 border-t border-gray-100">
                    <button
                      type="button"
                      onClick={closeShiftModal}
                      className="px-5 py-3 bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-black uppercase tracking-widest transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={shiftSubmitting}
                      className="px-7 py-3 bg-[#BE1E2D] hover:bg-black disabled:opacity-60 text-white text-xs font-black uppercase tracking-[0.18em] transition-colors shadow-md"
                    >
                      {shiftSubmitting ? 'Submitting...' : 'Confirm Shift Sign-Up'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
