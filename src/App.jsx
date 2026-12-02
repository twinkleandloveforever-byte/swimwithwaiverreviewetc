import { useState, useEffect } from 'react';
import { 
  Menu, X, Phone, Mail, MapPin, Clock, Users, Award, 
  Heart, CheckCircle, Waves, ChevronDown, GraduationCap, 
  Target, Search, ArrowRight, CheckCircle2, XCircle,
  User, LogOut, ChevronDown as ChevronDownIcon, LogIn, UserPlus
} from 'lucide-react';
import ReviewsMarquee from './ReviewsMarquee';
import SecretGallery, { PasswordModal } from './SecretGallery';
import ReviewSection from './ReviewSection';
import WaiverPage from './WaiverPage';
import AuthModal from './AuthModal';
import { supabase } from './lib/supabaseClient';

const formatUserPhone = (session) => {
  const phone = session?.user?.phone || '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    const d = digits.slice(1);
    return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  }
  return phone;
};

// ============ NAVIGATION ============
function Navbar({ session, onAccountClick, onLogout }) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuOpen && !e.target.closest('[data-user-menu]')) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [userMenuOpen]);

  const scrollToSection = (id) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  const navLinks = [
    { name: 'Home', id: 'home' },
    { name: 'About', id: 'about' },
    { name: 'Services', id: 'services' },
    { name: 'Contact', id: 'contact' },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-sm shadow-lg' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('home');
            }}
            className="flex items-center"
            aria-label="Back to top"
          >
            <img
              src="https://i.postimg.cc/vHZmZGFd/swimfixed-removebg-preview.png"
              alt="Swim with Sairy"
              className="h-10 md:h-12 w-auto"
            />
          </a>

          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className="text-ocean-800 hover:text-cyan-600 font-medium transition-colors"
              >
                {link.name}
              </button>
            ))}
            <button
              onClick={() => scrollToSection('contact')}
              className="bg-gradient-to-r from-cyan-500 to-ocean-500 text-white px-6 py-2.5 rounded-full font-semibold hover:from-cyan-600 hover:to-ocean-600 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Inquire Now
            </button>

            {session ? (
              <div className="relative" data-user-menu>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 px-4 py-2 rounded-full border-2 border-ocean-200 hover:border-cyan-400 transition-colors bg-white/80"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-cyan-400 to-ocean-600 flex items-center justify-center text-white text-xs font-bold">
                    <Phone className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-semibold text-ocean-800 max-w-[140px] truncate">
                    {formatUserPhone(session) || 'Account'}
                  </span>
                  <ChevronDownIcon className="w-4 h-4 text-ocean-500" />
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-ocean-100 py-2 animate-fade-in z-50">
                    <div className="px-4 py-2 border-b border-ocean-50">
                      <p className="text-xs text-ocean-400 font-medium uppercase tracking-wider">Signed in as</p>
                      <p className="text-sm text-ocean-800 font-semibold truncate">{formatUserPhone(session) || 'Account'}</p>
                    </div>
                    <button
                      onClick={() => { onLogout(); setUserMenuOpen(false); }}
                      className="w-full px-4 py-2.5 flex items-center gap-2 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={onAccountClick}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-full font-semibold text-ocean-800 border-2 border-ocean-200 hover:border-cyan-400 hover:text-cyan-600 transition-all bg-white/80"
              >
                <User className="w-4 h-4" />
                Account
              </button>
            )}
          </div>

          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-ocean-800 hover:bg-ocean-100 transition-colors"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {isOpen && (
          <div className="md:hidden bg-white border-t border-ocean-100 py-4 animate-fade-in">
            <div className="flex flex-col space-y-3">
              {navLinks.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="text-ocean-800 hover:text-cyan-600 font-medium py-2 px-4 text-left transition-colors"
                >
                  {link.name}
                </button>
              ))}
              <button
                onClick={() => scrollToSection('contact')}
                className="bg-gradient-to-r from-cyan-500 to-ocean-500 text-white px-6 py-3 rounded-full font-semibold mx-4 text-center"
              >
                Inquire Now
              </button>
              {session ? (
                <>
                  <div className="mx-4 py-2 px-4 bg-ocean-50 rounded-xl">
                    <p className="text-xs text-ocean-400 font-medium uppercase tracking-wider">Signed in as</p>
                    <p className="text-sm text-ocean-800 font-semibold truncate">{formatUserPhone(session) || 'Account'}</p>
                  </div>
                  <button
                    onClick={() => { onLogout(); setIsOpen(false); }}
                    className="flex items-center gap-2 text-red-600 font-medium py-2 px-4 text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    Log Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { onAccountClick(); setIsOpen(false); }}
                  className="flex items-center gap-2 text-ocean-800 font-medium py-2 px-4 text-left"
                >
                  <User className="w-4 h-4" />
                  Account
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

// ============ HERO SECTION ============
function HeroSection() {
  return (
    <section id="home" className="relative min-h-screen bg-gradient-to-br from-ocean-50 via-cyan-50 to-white flex items-center overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-cyan-200/40 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-ocean-200/40 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-cyan-100/30 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 lg:py-36">
        <div className="text-center max-w-5xl mx-auto">
          <div className="inline-flex items-center gap-2 bg-cyan-100 text-cyan-700 px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs sm:text-sm font-medium mb-3 md:mb-4 animate-fade-in">
            <Waves className="w-3.5 h-3.5 md:w-4 md:h-4" />
            Based in Sugar Land, Texas
          </div>

          <div className="flex justify-center mb-4 md:mb-6 animate-slide-up">
            <img
              src="https://i.postimg.cc/hPd5xdq7/Copilot-20260627-004810.png"
              alt="Swim with Sairy"
              className="max-h-[18vh] sm:max-h-[42vh] md:max-h-[50vh] lg:max-h-[54vh] w-auto object-contain my-[-20vh] sm:my-[-10vh]"
            />
          </div>

          <h1 className="font-display text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-ocean-900 leading-tight mb-3 md:mb-5 animate-slide-up">
            Private Swim Coaching
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-ocean-600 mt-1 md:mt-2">
              In Your Own Pool
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-ocean-700 max-w-3xl mx-auto mb-6 md:mb-8 leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Professional, individualized swim lessons brought directly to your home or local community pool.
          </p>

          <div className="bg-gradient-to-r from-ocean-900 via-ocean-800 to-cyan-800 rounded-2xl md:rounded-3xl p-4 sm:p-5 md:p-8 shadow-2xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <p className="text-cyan-200 text-xs sm:text-sm md:text-base font-medium mb-2 md:mb-3 uppercase tracking-wider">
              Book Your Lesson Today
            </p>
            <div className="flex flex-col md:flex-row items-center justify-center gap-3 md:gap-8 text-white">
              <a href="tel:3463263650" className="flex items-center gap-2 text-lg sm:text-xl md:text-2xl lg:text-3xl font-bold hover:text-cyan-300 transition-colors">
                <Phone className="w-5 h-5 md:w-8 md:h-8" />
                <span>346-326-3650</span>
              </a>
              <div className="hidden md:block w-px h-8 bg-white/30" />
              <a href="mailto:swimwithsairy@gmail.com" className="flex items-center gap-2 text-sm sm:text-base md:text-xl lg:text-2xl font-semibold hover:text-cyan-300 transition-colors">
                <Mail className="w-5 h-5 md:w-7 md:h-7" />
                <span className="break-all">swimwithsairy@gmail.com</span>
              </a>
            </div>
          </div>

          <div className="mt-6 md:mt-8 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            <a href="#contact" className="inline-flex items-center gap-2 text-ocean-600 hover:text-ocean-700 font-medium text-sm md:text-base">
              <span>Scroll to inquire</span>
              <ChevronDown className="w-4 h-4 md:w-5 md:h-5 animate-bounce" />
            </a>
          </div>
        </div>
      </div>

      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent" />
    </section>
  );
}

// ============ APPROVED ZIP CODES ============
const APPROVED_ZIP_CODES = [
'77479', '77498', '77478', '77406', '77469', '77407', '77459', '77489', '77083', '77072', '77494', '77471', '77036', '77082', '77099', '77071', 
];

// ============ MOBILE ADVANTAGE SECTION ============
function MobileAdvantage() {
  const [zipInput, setZipInput] = useState('');
  const [searchStatus, setSearchStatus] = useState('idle');
  const [clientEmail, setClientEmail] = useState('');
  const [emailSubmitted, setEmailSubmitted] = useState(false);

  const handleZipCheck = (e) => {
    e.preventDefault();
    const cleanZip = zipInput.trim();

    if (!cleanZip || cleanZip.length !== 5 || isNaN(cleanZip)) {
      setSearchStatus('invalid');
      return;
    }

    if (APPROVED_ZIP_CODES.includes(cleanZip)) {
      setSearchStatus('success');
    } else {
      setSearchStatus('out_of_range');
    }
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (clientEmail.trim()) {
      setEmailSubmitted(true);
    }
  };

  const handleResetSearch = () => {
    setSearchStatus('idle');
    setZipInput('');
    setEmailSubmitted(false);
    setClientEmail('');
  };

  return (
    <section className="py-20 md:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          <div className="relative">
            <div className="rounded-3xl bg-gradient-to-br from-ocean-50 to-cyan-50 p-8 md:p-10 border border-ocean-100 shadow-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-ocean-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-ocean-900">Check Service Area</h3>
                  <p className="text-sm text-ocean-600">See if mobile teachings are available in your area</p>
                </div>
              </div>

              {searchStatus === 'idle' || searchStatus === 'invalid' ? (
                <form onSubmit={handleZipCheck} className="space-y-4">
                  <div>
                    <label htmlFor="zipSearch" className="block text-sm font-semibold text-ocean-900 mb-2">
                      Enter your 5-digit Zip Code
                    </label>
                    <div className="relative">
                      <input
                        id="zipSearch"
                        type="text"
                        maxLength={5}
                        value={zipInput}
                        onChange={(e) => {
                          setZipInput(e.target.value);
                          if (searchStatus === 'invalid') setSearchStatus('idle');
                        }}
                        placeholder="e.g. 77478"
                        className="w-full px-5 py-4 pl-12 rounded-2xl border-2 border-ocean-200 bg-white text-ocean-900 text-lg font-medium focus:outline-none focus:border-cyan-500 transition-colors shadow-sm"
                      />
                      <Search className="w-6 h-6 text-ocean-400 absolute left-4 top-1/2 -translate-y-1/2" />
                    </div>
                    {searchStatus === 'invalid' && (
                      <p className="text-red-500 text-sm mt-2 font-medium">Please enter a valid 5-digit numerical zip code.</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-4 bg-gradient-to-r from-cyan-500 to-ocean-600 hover:from-cyan-600 hover:to-ocean-700 text-white font-bold rounded-2xl shadow-lg shadow-cyan-500/25 transition-all transform active:scale-[0.99] flex items-center justify-center gap-2"
                  >
                    Check Availability
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </form>
              ) : searchStatus === 'success' ? (
                <div className="bg-white p-6 rounded-2xl border border-emerald-100 shadow-sm text-center space-y-4">
                  <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-ocean-900">Great News!</h4>
                    <p className="text-ocean-700 mt-1">
                      We offer private mobile teachings in <span className="font-bold text-emerald-600">{zipInput}</span>.
                    </p>
                  </div>
                  <div className="pt-2 flex flex-col gap-2">
                    <a
                      href="#contact"
                      className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition-colors shadow-md block"
                    >
                      Schedule Your Lessons Now
                    </a>
                    <button
                      onClick={handleResetSearch}
                      className="text-sm text-ocean-500 hover:text-ocean-700 underline font-medium pt-1"
                    >
                      Check another zip code
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-6 rounded-2xl border border-amber-100 shadow-sm text-center space-y-4">
                  <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto">
                    <XCircle className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-ocean-900">Not in your area yet</h4>
                    <p className="text-ocean-700 text-sm mt-1">
                      Zip code <span className="font-semibold">{zipInput}</span> isn't in our primary travel range, but we are expanding rapidly!
                    </p>
                  </div>

                  {!emailSubmitted ? (
                    <form onSubmit={handleEmailSubmit} className="pt-2 space-y-3">
                      <p className="text-xs font-semibold text-ocean-600 uppercase tracking-wider">
                        Get notified when we expand to your zip:
                      </p>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          required
                          value={clientEmail}
                          onChange={(e) => setClientEmail(e.target.value)}
                          placeholder="Your email address"
                          className="flex-1 px-4 py-2.5 rounded-xl border border-ocean-200 text-sm text-ocean-900 focus:outline-none focus:border-cyan-500"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2.5 bg-ocean-900 hover:bg-ocean-800 text-white font-semibold rounded-xl text-sm transition-colors flex items-center gap-1"
                        >
                          <Mail className="w-4 h-4" />
                          Notify Me
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="p-3 bg-ocean-50 rounded-xl text-ocean-800 text-sm font-medium">
                      ✓ Thanks! We'll reach out when we expand to {zipInput}.
                    </div>
                  )}

                  <button
                    onClick={handleResetSearch}
                    className="text-sm text-ocean-500 hover:text-ocean-700 underline font-medium pt-1 block mx-auto"
                  >
                    Check another zip code
                  </button>
                </div>
              )}

              <div className="mt-8 pt-6 border-t border-ocean-100 flex items-center justify-between text-xs text-ocean-600">
                <span className="flex items-center gap-1.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  Active Hub: Sugar Land & Surrounding Areas
                </span>
                <span className="text-ocean-400 font-mono">Mobile Lessons</span>
              </div>
            </div>

            <div className="absolute -bottom-6 -right-6 bg-gradient-to-r from-cyan-500 to-ocean-500 rounded-2xl p-4 md:p-6 shadow-xl text-white hidden sm:block">
              <MapPin className="w-8 h-8 mb-2" />
              <p className="font-bold">Sugar Land, TX</p>
              <p className="text-cyan-100 text-sm">Mobile Service</p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-ocean-900 mb-6">
              Learn Where You're
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-ocean-600"> Most Comfortable</span>
            </h2>
            <p className="text-lg text-ocean-700 leading-relaxed mb-8">
              Based in Sugar Land, TX, I also serve Richmond, Rosenberg, Stafford, southeast Katy, and other surrounding areas.
            </p>

            <div className="space-y-4">
              {[
                { icon: Heart, text: 'I travel to YOU' },
                { icon: Users, text: 'No pool? No problem! I host lessons at local pools near me as well.' },
                { icon: Clock, text: 'Flexible scheduling, 7 days a week' },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-4 p-4 bg-ocean-50 rounded-xl hover:bg-ocean-100 transition-colors">
                  <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-cyan-400 to-ocean-500 rounded-xl flex items-center justify-center">
                    <item.icon className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-ocean-800 font-medium">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

// ============ ABOUT SECTION ============
function AboutSection({ onSecretClick }) {
  return (
    <section id="about" className="py-20 md:py-28 bg-gradient-to-br from-ocean-50 via-cyan-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-5 gap-12 lg:gap-16 items-center">
          <div className="lg:col-span-2">
            <div className="relative">
              <div className="aspect-[3/4] rounded-3xl overflow-hidden border-4 border-white shadow-2xl">
                <img
                  src="https://i.postimg.cc/g0m4txjn/image000000.jpg"
                  alt="Professional swim instructor portrait"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-4 -left-4 sm:-bottom-6 sm:-left-6 bg-white rounded-2xl p-4 shadow-xl">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-ocean-500 rounded-full flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="font-bold text-ocean-900">Sairy</p>
                    <p className="text-sm text-ocean-600">Professional Instructor</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-ocean-900 mb-6">
              Meet Your Instructor
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-ocean-600">Coach Sairy</span>
            </h2>

            <div className="space-y-6 text-ocean-700 leading-relaxed">
              <p className="text-lg">
                I started Swim with Sairy at 16 years old with a simple dream: to bring my favorite sport to my local community, helping people of all ages unlock a lifetime of fun and confidence in the water. For me, the water is a place of complete calm: that gentle, silky flow brushing over your skin as the world seems to fade away...
              </p>

              <p>
                I know better than anyone what it's like to stand at the edge of the
                pool deck, wondering if I'd ever truly feel at home with water. Growing up in cold swimsuits, wet 
                towels, and a seemingly permanent tan taught me that the only to push myself to the first place medal was one lap at a time.
              </p>

              <p>
                Over the years, the dampness and dedication have turned the swimming pool into my second home, and that is the 
                exact journey I am so excited to take you on. I understand the challenges, the small breakthroughs, and the 
                seemingly endless plateaus of progress. My goal is to bring you the exact same devotion that once fueled my competitive years.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { number: 'Lifeguard', label: 'Certified' },
                { number: 'CPR/AED', label: 'Certified' },
                { number: 'Water Safety Instructor', label: 'Certified' },
              ].map((item, index) => (
                <div key={index} className="bg-white rounded-xl p-4 text-center shadow-lg">
                  <p className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-ocean-600">
                    {item.number}
                  </p>
                  <p className="text-sm text-ocean-600">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-12 md:mt-16 text-center">
          <button
            onClick={onSecretClick}
            className="text-xs text-ocean-400 hover:text-cyan-500 transition-colors font-medium tracking-wide"
          >
            Secret Page
          </button>
        </div>
      </div>
    </section>
  );
}

// ============ PROGRAMS SECTION ============
function ProgramsSection() {
  const programs = [
    {
      title: 'Beginner & Kids Lessons',
      description: 'From beginner safety skills to building proper stroke technique, building confidence in a fun, supportive environment is essential.',
      image: 'https://i.postimg.cc/gjZ81gFJ/2c86c171-cae2-4b62-8985-5d2ef443a584.jpg',
      icon: Heart,
      features: ['Water Safety', 'Floating Skills', 'Breath Control', 'Fun Learning'],
    },
    {
      title: 'Adult Swim Instruction',
      description: 'Tailored for adults learning to swim, overcoming water anxiety, or mastering low-impact fitness. It\'s never too late to become confident in the water.',
      image: 'https://i.postimg.cc/bYVqgyNX/IMG-20260703-170513.jpg',
      icon: GraduationCap,
      features: ['Overcome Anxiety', 'Build Confidence', 'Low-Impact Fitness', 'Personal Pace'],
    },
    {
      title: 'Skill & Stroke Refinement',
      description: 'Advanced competitive coaching, stroke mechanics, endurance, and efficiency refinement for competitors seeking to perfect their technique.',
      image: 'https://i.postimg.cc/y8gxcJmC/20260705-184156(1).jpg',
      icon: Target,
      features: ['Stroke Mechanics', 'Endurance', 'Competition Prep', 'Technique Analysis'],
    },
  ];

  return (
    <section id="services" className="py-20 md:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-ocean-900 mb-6">
            Programs for
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-ocean-600"> Every Level</span>
          </h2>
          <p className="text-lg text-ocean-700 leading-relaxed">
            From first splashes to competitive performance, I offer structured lesson tracks tailored to your goals.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {programs.map((program, index) => (
            <div
              key={index}
              className="group bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border border-ocean-100 hover:border-cyan-300"
            >
              <div className="relative aspect-[4/3] overflow-hidden">
                <img
                  src={program.image}
                  alt={program.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ocean-900/60 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg">
                    <program.icon className="w-7 h-7 text-cyan-600" />
                  </div>
                </div>
              </div>

              <div className="p-6 md:p-8">
                <h3 className="font-display text-xl md:text-2xl font-bold text-ocean-900 mb-3">
                  {program.title}
                </h3>
                <p className="text-ocean-600 mb-6 leading-relaxed">
                  {program.description}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {program.features.map((feature, fIndex) => (
                    <div key={fIndex} className="flex items-center gap-2 text-sm">
                      <CheckCircle className="w-4 h-4 text-cyan-500 flex-shrink-0" />
                      <span className="text-ocean-700">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ============ SUCCESS MODAL ============
function SuccessModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ocean-900/50 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 text-center animate-slide-up">
        <div className="w-20 h-20 bg-gradient-to-br from-cyan-400 to-ocean-500 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-white" />
        </div>

        <h3 className="font-display text-2xl font-bold text-ocean-900 mb-3">
          Inquiry Sent Successfully!
        </h3>
        <p className="text-ocean-600 mb-6">
          Thank you for your interest! Your inquiry has been sent directly to the instructor.
          Expect a response within 24-48 hours.
        </p>

        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-cyan-500 to-ocean-500 text-white py-3 rounded-xl font-semibold hover:from-cyan-600 hover:to-ocean-600 transition-all shadow-lg hover:shadow-xl"
        >
          Close
        </button>
      </div>
    </div>
  );
}

// ============ CONTACT FORM SECTION ============
function ContactSection({ onInquirySuccess }) {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    swimmerAge: '',
    location: '',
    preferredTimes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});

  const skillLevels = [
    'Baby (Ages 0-2) - Introduction to Water',
    'Preschool (Ages 2-4) - Beginner',
    'Preschool (Ages 2-4) - Some Experience',
    'Child (Ages 5-8) - Beginner',
    'Child (Ages 5-8) - Intermediate',
    'Child (Ages 5-8) - Advanced',
    'Youth (Ages 9-12) - Beginner',
    'Youth (Ages 9-12) - Intermediate',
    'Youth (Ages 9-12) - Advanced',
    'Teen (Ages 13-17) - Beginner',
    'Teen (Ages 13-17) - Intermediate',
    'Teen (Ages 13-17) - Advanced',
    'Adult (18+) - Beginner',
    'Adult (18+) - Intermediate',
    'Adult (18+) - Advanced',
  ];

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.swimmerAge) {
      newErrors.swimmerAge = 'Please select swimmer age and level';
    }

    if (!formData.location.trim()) {
      newErrors.location = 'Location details are required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch('https://formspree.io/f/mzdlpdzj', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          fullName: formData.fullName,
          email: formData.email,
          phone: formData.phone,
          swimmerAge: formData.swimmerAge,
          location: formData.location,
          preferredTimes: formData.preferredTimes,
          _subject: `New Swim Lesson Inquiry from ${formData.fullName}`,
        }),
      });

      if (response.ok) {
        setShowModal(true);
        setErrors({});
        setTimeout(() => {
          onInquirySuccess({ ...formData });
          setFormData({
            fullName: '',
            email: '',
            phone: '',
            swimmerAge: '',
            location: '',
            preferredTimes: '',
          });
        }, 2500);
      } else {
        console.error('Formspree returned an error response.');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  return (
    <section id="contact" className="py-20 md:py-28 bg-gradient-to-br from-ocean-50 via-cyan-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-ocean-900 mb-6">
            Ready to Start?
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-ocean-600">
              Send an Inquiry Today
            </span>
          </h2>

          <div className="bg-gradient-to-r from-ocean-900 via-ocean-800 to-cyan-800 rounded-2xl p-6 md:p-8 shadow-xl mb-8">
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-8 text-white">
              <a href="tel:3463263650" className="flex items-center gap-2 text-lg md:text-xl font-bold hover:text-cyan-300 transition-colors">
                <Phone className="w-5 h-5 md:w-6 md:h-6" />
                <span>Phone: 346-326-3650</span>
              </a>
              <div className="hidden md:block w-px h-8 bg-white/30" />
              <a href="mailto:swimwithsairy@gmail.com" className="flex items-center gap-2 text-lg md:text-xl font-bold hover:text-cyan-300 transition-colors">
                <Mail className="w-5 h-5 md:w-6 md:h-6" />
                <span>swimwithsairy@gmail.com</span>
              </a>
            </div>
          </div>
        </div>

        <div className="max-w-2xl mx-auto bg-white rounded-3xl p-8 md:p-10 shadow-2xl border border-ocean-100">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-ocean-900 mb-2">Full Name *</label>
              <input
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-ocean-200 focus:outline-none focus:border-cyan-500"
                placeholder="John Doe"
              />
              {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName}</p>}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-ocean-900 mb-2">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-ocean-200 focus:outline-none focus:border-cyan-500"
                  placeholder="john@example.com"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-ocean-900 mb-2">Phone Number *</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-xl border border-ocean-200 focus:outline-none focus:border-cyan-500"
                  placeholder="(346) 326-3650"
                />
                {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-ocean-900 mb-2">Swimmer Age & Level *</label>
              <select
                name="swimmerAge"
                value={formData.swimmerAge}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-ocean-200 focus:outline-none focus:border-cyan-500 bg-white"
              >
                <option value="">Select Swimmer Level...</option>
                {skillLevels.map((level, idx) => (
                  <option key={idx} value={level}>{level}</option>
                ))}
              </select>
              {errors.swimmerAge && <p className="text-red-500 text-xs mt-1">{errors.swimmerAge}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-ocean-900 mb-2">Location / Pool Availability *</label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full px-4 py-3 rounded-xl border border-ocean-200 focus:outline-none focus:border-cyan-500"
                placeholder="e.g., Home pool in Sugar Land, or need local pool"
              />
              {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-ocean-900 mb-2">Preferred Days / Times</label>
              <textarea
                name="preferredTimes"
                value={formData.preferredTimes}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-ocean-200 focus:outline-none focus:border-cyan-500"
                placeholder="e.g., Weekday evenings after 5 PM, or Saturday mornings"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 bg-gradient-to-r from-cyan-500 to-ocean-600 hover:from-cyan-600 hover:to-ocean-700 text-white font-bold rounded-xl shadow-lg transition-all"
            >
              {isSubmitting ? 'Sending...' : 'Submit Inquiry'}
            </button>
          </form>
        </div>
      </div>

      <SuccessModal isOpen={showModal} onClose={() => setShowModal(false)} />
    </section>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showSecretGallery, setShowSecretGallery] = useState(false);
  const [showWaiver, setShowWaiver] = useState(false);
  const [inquiryData, setInquiryData] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [session, setSession] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, sess) => {
      setSession(sess);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.error('Error during logout:', err?.message || err);
    }
    setSession(null);
  };

  const handleSecretClick = () => {
    setShowPasswordModal(true);
  };

  const handlePasswordSuccess = () => {
    setShowPasswordModal(false);
    setShowSecretGallery(true);
    window.scrollTo(0, 0);
  };

  const handleInquirySuccess = (data) => {
    setInquiryData(data);
    setShowWaiver(true);
    window.scrollTo(0, 0);
  };

  if (showSecretGallery) {
    return <SecretGallery onBack={() => setShowSecretGallery(false)} />;
  }

  if (showWaiver) {
    return <WaiverPage inquiryData={inquiryData} onBack={() => setShowWaiver(false)} />;
  }

  return (
    <div className="min-h-screen bg-white text-ocean-900 antialiased font-sans">
      <Navbar session={session} onAccountClick={() => setShowAuthModal(true)} onLogout={handleLogout} />
      <HeroSection />
      <MobileAdvantage />
      <AboutSection onSecretClick={handleSecretClick} />
      <ProgramsSection />
      {ReviewsMarquee && <ReviewsMarquee />}
      <ReviewSection />
      <ContactSection onInquirySuccess={handleInquirySuccess} />
      <PasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onSuccess={handlePasswordSuccess}
      />
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={() => setShowAuthModal(false)}
      />
    </div>
  );
}
