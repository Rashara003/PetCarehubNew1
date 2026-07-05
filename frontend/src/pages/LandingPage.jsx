// frontend/src/pages/LandingPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { 
    Stethoscope, 
    ShieldAlert, 
    Award, 
    Star, 
    Mail, 
    Phone, 
    MapPin, 
    Clock, 
    User, 
    CheckCircle2, 
    ChevronRight, 
    Calendar, 
    Clipboard, 
    HeartPulse, 
    Bell, 
    MessageSquare,
    Search,
    Plus,
    SlidersHorizontal,
    Camera,
    ThumbsUp,
    ThumbsDown
} from 'lucide-react';

export default function LandingPage({ currentTab, setCurrentTab }) {
    const [blogs, setBlogs] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [selectedBlog, setSelectedBlog] = useState(null);
    const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', message: '' });
    const [contactSuccess, setContactSuccess] = useState(false);
    const [subscribedEmail, setSubscribedEmail] = useState('');
    const [subscriptionSuccess, setSubscriptionSuccess] = useState(false);

    // Blog states
    const [blogSearchQuery, setBlogSearchQuery] = useState('');
    const [selectedBlogCategory, setSelectedBlogCategory] = useState('All Articles');

    // Dynamic Filter states for Reviews Dashboard
    const [reviewSearchQuery, setReviewSearchQuery] = useState('');
    const [selectedPetType, setSelectedPetType] = useState('All Pet Types');
    const [selectedService, setSelectedService] = useState('All Services');
    const [isWriteReviewModalOpen, setIsWriteReviewModalOpen] = useState(false);
    const [writeReviewForm, setWriteReviewForm] = useState({
        reviewer_name: '',
        pet_name: '',
        pet_type: 'Dog',
        rating: 5,
        comment: '',
        category: 'General Checkup'
    });

    // Stepper Wizard states for premium Write Review page
    const [isWritingReviewWizard, setIsWritingReviewWizard] = useState(false);
    const [wizardStep, setWizardStep] = useState(1);
    const [selectedPetId, setSelectedPetId] = useState('pet-1');
    const [isAddingCustomPet, setIsAddingCustomPet] = useState(false);
    const [customPetForm, setCustomPetForm] = useState({ name: '', breed: '' });
    const [reviewRatings, setReviewRatings] = useState({ overall: 4, expertise: 4, cleanliness: 5, kindness: 3 });
    const [recommendClinic, setRecommendClinic] = useState('yes');
    const [uploadedPhotos, setUploadedPhotos] = useState([]);
    const [reviewComment, setReviewComment] = useState('');
    const [submittedWizardSummary, setSubmittedWizardSummary] = useState(null);

    const defaultPets = [
        { id: 'pet-1', name: 'Buddy', breed: 'Golden Retriever', type: 'Dog', avatar: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=150' },
        { id: 'pet-2', name: 'Luna', breed: 'Calico Cat', type: 'Cat', avatar: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=150' },
        { id: 'pet-3', name: 'Mochi', breed: 'Bichon Frise', type: 'Bichon Frise', avatar: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&q=80&w=150' }
    ];
    const [customPets, setCustomPets] = useState([]);

    // Refs for smooth scrolling navigation
    const homeRef = useRef(null);
    const aboutRef = useRef(null);
    const servicesRef = useRef(null);
    const doctorsRef = useRef(null);
    const blogsRef = useRef(null);
    const contactRef = useRef(null);

    // Fallback data matching the premium screenshot designs
    const defaultBlogs = [
        {
            id: 1,
            title: 'Navigating Your First Months of Puppyhood: A Clinical Guide',
            summary: 'Expert veterinary advice on vaccinations, socialization milestones, and early nutritional requirements for your new companion.',
            content: 'Welcoming a new puppy into your home is one of life\'s most rewarding experiences, yet it carries a significant clinical responsibility. The first few months are critical for physical development, behavioral molding, and long-term immunological health.\n\nThe Initial Consultation\n\nYour first visit to the clinic should ideally occur within 48 to 72 hours of adoption. During this assessment, we perform a comprehensive "nose-to-tail" examination. This isn\'t just about vaccinations; it\'s about establishing a health baseline. We look at heart rhythm, joint stability, and dental alignment to catch congenital issues early.\n\nPrevention is not just a medical strategy; it\'s the foundation of a decade-long partnership between you and your pet\'s biology. — Clinical Tip from Dr. Perera\n\nSocialization Milestones\n\nThe "window of socialization" typically closes between 14 and 16 weeks. This period is biologically programmed for the brain to categorize experiences as "safe" or "dangerous." Clinical research suggests that positive exposure to diverse surfaces, sounds, and species during this phase reduces the risk of anxiety-related disorders in adulthood by up to 60%.\n\n- Weeks 8-10: Focus on varied household sounds (vacuum, doorbell) and indoor environments.\n- Weeks 10-12: Controlled introduction to vaccinated adult dogs and novel human appearances.\n- Weeks 12-16: Exploration of safe public spaces after the second round of Core Vaccinations.\n\nNutritional Essentials\n\nPuppy nutrition requires a precise balance of Calcium and Phosphorus to ensure steady skeletal growth. Large breed puppies, in particular, require calorie-restricted formulas to prevent growing "too fast," which can lead to hip and elbow dysplasia later in life. Always look for AAFCO labeling specific to the "growth" stage.',
            author_name: 'Dr. Amara Perera',
            author_role: 'Chief Medical Officer',
            author_avatar: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150',
            author_credentials: 'DVM, PHD (ANIMAL NUTRITION)',
            author_bio: 'With over 15 years in clinical practice, Dr. Amara specializes in early developmental health and nutritional science for domestic companions.',
            created_at: '2026-06-25',
            category: 'Puppy Care',
            read_time: '8 MIN READ',
            image_path: '/blog_puppy.png',
            tags: ['PUPPY CARE', 'PREVENTATIVE HEALTH', 'EXPERT ADVICE'],
            featured: true
        },
        {
            id: 2,
            title: 'Understanding Your Cat\'s Nutritional Needs',
            summary: 'Beyond the bowl: exploring grain-free diets, essential taurine levels, and weight management strategies for indoor cats.',
            content: 'Felines are obligate carnivores, meaning their bodies are biologically designed to process animal protein, not carbohydrates. Understanding this simple biological fact is the key to preventing common feline conditions like diabetes, kidney disease, and obesity.\n\nEssential Nutrients: Taurine & Amino Acids\n\nUnlike dogs, cats cannot synthesize certain essential amino acids like taurine. A deficiency in taurine can lead to dilated cardiomyopathy (a serious heart condition) and blindness. Commercial cat foods must meet rigorous standards, but if you feed a raw or home-cooked diet, clinical oversight is mandatory.\n\nHydration: Canned vs. Dry\n\nCats have a low thirst drive because their desert ancestors obtained moisture from prey. Chronic mild dehydration is common in cats fed exclusively dry kibble, contributing to urinary crystals and feline lower urinary tract disease (FLUTD). Incorporating high-quality wet food is one of the easiest ways to ensure proper hydration.',
            author_name: 'Dr. Sarah Smith',
            author_role: 'Attending Veterinarian',
            author_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100',
            created_at: '2026-06-20',
            category: 'Nutrition',
            read_time: '5 MIN READ',
            image_path: '/blog_cat.png',
            tags: ['FELINE CARE', 'NUTRITION', 'PREVENTATIVE'],
            featured: false
        },
        {
            id: 3,
            title: 'Protecting Pets During Monsoon Season',
            summary: 'Common health issues to watch for during the heavy rains and how to keep your pet\'s dry, safe, and free from paw infections.',
            content: 'Monsoon season brings welcome relief from the heat, but the high humidity and damp conditions create the perfect breeding ground for bacteria, fungi, and parasites. Taking proactive steps can prevent common monsoon ailments like paw dermatophytosis, ear infections, and tick-borne diseases.\n\nPaw Hygiene: The Golden Rule\n\nWalking your dog on wet roads exposes their paws to contaminated water, sewage, and fungi. Always wash their paws with a pet-safe antiseptic wash after walks and dry them thoroughly, paying special attention to the spaces between the claws. Wet paws left to air-dry often lead to painful interdigital dermatitis.',
            author_name: 'Dr. Amit Patel',
            author_role: 'Senior Consultant',
            author_avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100',
            created_at: '2026-06-18',
            category: 'Seasonal Health',
            read_time: '6 MIN READ',
            image_path: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=300',
            tags: ['SEASONAL HEALTH', 'DOG CARE', 'VACCINATION'],
            featured: false
        },
        {
            id: 4,
            title: 'The Science of Hydration for Senior Dogs',
            summary: 'Why water intake is critical for kidney health as dogs age, and innovative ways to encourage picky seniors to drink more.',
            content: 'As dogs enter their senior years, their metabolic processes change, and organ function gradually declines. Kidney disease is one of the most common diagnoses in older dogs. Because the kidneys lose their ability to concentrate urine, senior dogs must drink significantly more water to flush metabolic waste from their bodies.',
            author_name: 'Dr. Robert Davis',
            author_role: 'Vet Surgeon',
            author_avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
            created_at: '2026-06-15',
            category: 'Vet Insights',
            read_time: '4 MIN READ',
            image_path: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=300',
            tags: ['SENIOR PETS', 'HYDRATION', 'CLINICAL INSIGHTS'],
            featured: false
        },
        {
            id: 5,
            title: 'Essential Annual Screenings Explained',
            summary: 'What really happens during your pet\'s annual blood work and why these markers are key to early disease detection.',
            content: 'Annual wellness exams are the cornerstone of preventative veterinary medicine. While a physical exam provides vital information, blood chemistry profiles and complete blood counts (CBC) let us look beneath the surface to detect diseases like diabetes, liver disease, and kidney impairment before symptoms arise.',
            author_name: 'Dr. Sarah Smith',
            author_role: 'Attending Veterinarian',
            author_avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100',
            created_at: '2026-06-10',
            category: 'Preventative Health',
            read_time: '7 MIN READ',
            image_path: '/vet_with_dog.png',
            tags: ['PREVENTATIVE', 'WELLNESS', 'DIAGNOSTICS'],
            featured: false
        },
        {
            id: 6,
            title: 'The Holistic Guide to Rabbit Wellness',
            summary: 'Common dental pitfalls and nutritional imperatives for rabbits, guinea pigs, and other small mammals.',
            content: 'Small mammals like rabbits and guinea pigs have unique anatomical and physiological requirements. Unlike dogs and cats, their teeth grow continuously throughout their lives. Providing the right diet is essential to wear down their teeth and keep their gastrointestinal systems functioning.',
            author_name: 'Dr. Amit Patel',
            author_role: 'Senior Consultant',
            author_avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100',
            created_at: '2026-06-05',
            category: 'Small Pets',
            read_time: '10 MIN READ',
            image_path: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&q=80&w=300',
            tags: ['SMALL PETS', 'RABBITS', 'NUTRITION'],
            featured: false
        },
        {
            id: 7,
            title: 'Emergency First Aid for Every Pet Owner',
            summary: 'Crucial steps to take before reaching the clinic: managing minor wounds and identifying early signs of toxicity.',
            content: 'Accidents happen, and knowing what to do in the first critical minutes can make a life-saving difference. Whether it is a minor cut, a heat stroke, or ingestion of toxic household items, every pet parent should have a basic understanding of first aid.',
            author_name: 'Dr. Robert Davis',
            author_role: 'Vet Surgeon',
            author_avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
            created_at: '2026-06-01',
            category: 'Safety',
            read_time: '12 MIN READ',
            image_path: 'https://images.unsplash.com/photo-1606206591513-adbf85a2c926?auto=format&fit=crop&q=80&w=300',
            tags: ['SAFETY', 'EMERGENCY', 'FIRST AID'],
            featured: false
        }
    ];

    const defaultReviews = [
        { 
            reviewer_name: 'Nilanthi Perera', 
            rating: 5, 
            comment: '"PawCare has completely changed how I manage Buddy\'s vaccines. The clinical precision combined with the easy-to-use app is a lifesaver. No more paper records!"',
            role: 'Owner of Buddy (Golden Retriever)',
            date: '2 days ago',
            initials: 'NP',
            pet_type: 'Dog',
            category: 'GENERAL CHECKUP',
            avatar_url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100',
            verified: true
        },
        { 
            reviewer_name: 'Rohan Gunaratne', 
            rating: 5, 
            comment: '"The digital records section is so professional. My vet was impressed when I showed her everything from my phone during a surprise visit. Truly revolutionary care."',
            role: 'Owner of Luna (Persian Cat)',
            date: '1 week ago',
            initials: 'RG',
            pet_type: 'Cat',
            category: 'DIGITAL RECORDS',
            avatar_url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100',
            verified: true
        },
        { 
            reviewer_name: 'Sajith Mendis', 
            rating: 5, 
            comment: '"The AI symptom checker helped me identify a minor issue before it became serious. I\'m so grateful for this tool. Highly recommend it to all pet owners."',
            role: 'Owner of Max (German Shepherd)',
            date: 'Feb 14, 2024',
            initials: 'SM',
            pet_type: 'Dog',
            category: 'SYMPTOM CHECKER',
            avatar_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100',
            verified: true
        },
        { 
            reviewer_name: 'Anjali Fernando', 
            rating: 5, 
            comment: '"Finding a vet who understands birds is hard, but PawCare made the booking process and record keeping so simple. Mango is in good hands."',
            role: 'Owner of Mango (Conure)',
            date: 'Feb 10, 2024',
            initials: 'AF',
            pet_type: 'Bird',
            category: 'SPECIALIST CONSULT',
            avatar_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100',
            verified: true
        },
        { 
            reviewer_name: 'Dr. Amara Perera', 
            rating: 5, 
            comment: '"We built PawCare to empower pet owners with professional-grade tools. Seeing thousands of users benefit daily is our greatest reward."',
            role: 'Founder (Review of Internal Systems)',
            date: 'Jan 28, 2024',
            initials: 'AP',
            pet_type: 'Other',
            category: 'INTERNAL INSIGHTS',
            avatar_url: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=100',
            verified: true
        }
    ];

    // Fetch public data and merge with templates
    useEffect(() => {
        const fetchPublicData = async () => {
            try {
                const blogData = await api.get('/blogs');
                if (blogData.success && blogData.blogs && blogData.blogs.length > 0) {
                    const enrichedBlogs = blogData.blogs.map((b, idx) => ({
                        ...b,
                        category: idx % 3 === 0 ? 'Checkups' : idx % 3 === 1 ? 'Wellness' : 'Nutrition',
                        image_path: idx % 3 === 0 ? '/blog_puppy.png' : idx % 3 === 1 ? '/blog_cat.png' : '/blog_burger.png'
                    }));
                    setBlogs(enrichedBlogs);
                } else {
                    setBlogs(defaultBlogs);
                }
            } catch (err) {
                setBlogs(defaultBlogs);
            }

            try {
                const reviewData = await api.get('/reviews');
                if (reviewData.success && reviewData.reviews && reviewData.reviews.length > 0) {
                    const enrichedReviews = reviewData.reviews.map((r, idx) => ({
                        ...r,
                        role: r.role || `Owner of Pet`,
                        date: r.created_at ? new Date(r.created_at).toLocaleDateString(undefined, {month: 'short', year: 'numeric'}) : 'Oct 2023',
                        initials: r.reviewer_name ? r.reviewer_name.split(' ').map(n => n[0]).join('').toUpperCase() : 'JD',
                        pet_type: idx % 3 === 0 ? 'Dog' : idx % 3 === 1 ? 'Cat' : 'Other',
                        category: idx % 3 === 0 ? 'GENERAL CHECKUP' : idx % 3 === 1 ? 'DIGITAL RECORDS' : 'SYMPTOM CHECKER',
                        avatar_url: idx % 2 === 0 ? 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100' : 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100',
                        verified: true
                    }));
                    
                    // Merge fetched reviews with default ones so screenshot list is always visible
                    setReviews([...defaultReviews, ...enrichedReviews]);
                } else {
                    setReviews(defaultReviews);
                }
            } catch (err) {
                setReviews(defaultReviews);
            }
        };
        fetchPublicData();
    }, []);

    // Tab tracking and scrolling logic
    useEffect(() => {
        setSelectedBlog(null);
        setIsWritingReviewWizard(false);

        const scrollToRef = (refElement) => {
            if (refElement && refElement.current) {
                const offset = 90;
                const bodyRect = document.body.getBoundingClientRect().top;
                const elementRect = refElement.current.getBoundingClientRect().top;
                const elementPosition = elementRect - bodyRect;
                const offsetPosition = elementPosition - offset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        };

        if (currentTab === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (currentTab === 'about') {
            scrollToRef(aboutRef);
        } else if (currentTab === 'services') {
            scrollToRef(servicesRef);
        } else if (currentTab === 'vets') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (currentTab === 'blogs') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else if (currentTab === 'contact') {
            scrollToRef(contactRef);
        }
    }, [currentTab]);

    const handleContactSubmit = (e) => {
        e.preventDefault();
        setContactSuccess(true);
        setTimeout(() => {
            setContactForm({ name: '', email: '', phone: '', message: '' });
            setContactSuccess(false);
        }, 3000);
    };

    // Submitting a review locally
    const handleWriteReviewSubmit = (e) => {
        e.preventDefault();
        const newEntry = {
            id: Date.now(),
            reviewer_name: writeReviewForm.reviewer_name,
            rating: parseInt(writeReviewForm.rating),
            comment: `"${writeReviewForm.comment}"`,
            role: `Owner of ${writeReviewForm.pet_name} (${writeReviewForm.pet_type})`,
            date: 'Today',
            initials: writeReviewForm.reviewer_name.split(' ').map(n => n[0]).join('').toUpperCase() || 'P',
            pet_type: writeReviewForm.pet_type,
            category: writeReviewForm.category.toUpperCase(),
            avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100', // Default avatar
            verified: true
        };

        setReviews([newEntry, ...reviews]);
        setIsWriteReviewModalOpen(false);
        setWriteReviewForm({
            reviewer_name: '',
            pet_name: '',
            pet_type: 'Dog',
            rating: 5,
            comment: '',
            category: 'General Checkup'
        });
    };

    // Filter Reviews Board
    const getFilteredReviews = () => {
        return reviews.filter(rev => {
            // Text search matches reviewer name, role, comment, or category
            const matchesText = 
                rev.reviewer_name.toLowerCase().includes(reviewSearchQuery.toLowerCase()) ||
                rev.comment.toLowerCase().includes(reviewSearchQuery.toLowerCase()) ||
                rev.role.toLowerCase().includes(reviewSearchQuery.toLowerCase()) ||
                rev.category.toLowerCase().includes(reviewSearchQuery.toLowerCase());
            
            // Pet Type filter
            const matchesPetType = 
                selectedPetType === 'All Pet Types' || 
                rev.pet_type === selectedPetType;
            
            // Service filter
            const matchesService = 
                selectedService === 'All Services' || 
                rev.category.toLowerCase().replace(/_/g, ' ') === selectedService.toLowerCase();

            return matchesText && matchesPetType && matchesService;
        });
    };

    const filteredReviews = getFilteredReviews();

    // RENDER: Interactive Multi-Step Write Review Wizard Page
    const renderReviewWizard = () => {
        const allPets = [...defaultPets, ...customPets];
        const selectedPet = allPets.find(p => p.id === selectedPetId) || allPets[0];

        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 text-left font-sans bg-[#FAF8F5]">
                
                {/* Stepper Progress Bar */}
                <div className="flex items-center justify-start space-x-6 sm:space-x-12 mb-4 pb-6 border-b border-slate-200/60 max-w-2xl">
                    <div className="flex items-center space-x-3">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            wizardStep === 1 ? 'bg-brand-olive text-white ring-4 ring-brand-light-green' : 'bg-slate-200 text-slate-500'
                        }`}>
                            1
                        </span>
                        <span className={`text-[10px] sm:text-xs font-extrabold tracking-wider uppercase ${
                            wizardStep === 1 ? 'text-brand-olive font-extrabold border-b-2 border-brand-olive pb-1' : 'text-slate-400 font-semibold'
                        }`}>
                            Select Pet
                        </span>
                    </div>
                    <div className="h-px bg-slate-200 w-8 sm:w-16"></div>
                    
                    <div className="flex items-center space-x-3">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            wizardStep === 2 ? 'bg-brand-olive text-white ring-4 ring-brand-light-green' : 'bg-slate-200 text-slate-500'
                        }`}>
                            2
                        </span>
                        <span className={`text-[10px] sm:text-xs font-extrabold tracking-wider uppercase ${
                            wizardStep === 2 ? 'text-brand-olive font-extrabold border-b-2 border-brand-olive pb-1' : 'text-slate-400 font-semibold'
                        }`}>
                            Rate & Review
                        </span>
                    </div>
                    <div className="h-px bg-slate-200 w-8 sm:w-16"></div>
                    
                    <div className="flex items-center space-x-3">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                            wizardStep === 3 ? 'bg-brand-olive text-white ring-4 ring-brand-light-green' : 'bg-slate-200 text-slate-500'
                        }`}>
                            3
                        </span>
                        <span className={`text-[10px] sm:text-xs font-extrabold tracking-wider uppercase ${
                            wizardStep === 3 ? 'text-brand-olive font-extrabold border-b-2 border-brand-olive pb-1' : 'text-slate-400 font-semibold'
                        }`}>
                            Submit
                        </span>
                    </div>
                </div>

                {/* Main 2-column layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    {/* Left Column (Stepper Contents): span 8 */}
                    <div className="lg:col-span-8 space-y-8">
                        {wizardStep === 1 && (
                            <div className="space-y-8">
                                <div className="space-y-2">
                                    <h2 className="text-3xl sm:text-4xl font-bold font-serif text-brand-olive leading-tight">
                                        Which pet visited Dr. Niluka?
                                    </h2>
                                    <p className="text-slate-400 text-xs sm:text-sm font-semibold">
                                        Choose one of your saved pets or add a new patient.
                                    </p>
                                </div>
                                
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    {allPets.map((pet) => (
                                        <div
                                            key={pet.id}
                                            onClick={() => setSelectedPetId(pet.id)}
                                            className={`bg-white p-5 rounded-[2rem] border-2 cursor-pointer text-center flex flex-col items-center justify-center space-y-4 transition-all hover:shadow-md ${
                                                selectedPetId === pet.id 
                                                    ? 'border-brand-olive shadow-sm ring-2 ring-brand-olive/10' 
                                                    : 'border-slate-100/80 shadow-sm hover:border-slate-200'
                                            }`}
                                        >
                                            <div className="w-16 h-16 rounded-full overflow-hidden border border-brand-light-green bg-slate-50">
                                                <img src={pet.avatar} alt={pet.name} className="w-full h-full object-cover" />
                                            </div>
                                            <div>
                                                <h4 className="text-xs sm:text-sm font-extrabold text-brand-olive leading-tight">{pet.name}</h4>
                                                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">{pet.breed}</p>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Add New Pet Card */}
                                    <div
                                        onClick={() => setIsAddingCustomPet(true)}
                                        className="bg-white border-2 border-dashed border-slate-200 hover:border-brand-olive rounded-[2rem] p-5 flex flex-col items-center justify-center text-center space-y-2.5 cursor-pointer transition-all hover:bg-brand-light-green/20 min-h-[140px] group"
                                    >
                                        <span className="p-2.5 bg-brand-light-green text-brand-olive rounded-full group-hover:scale-105 transition-transform">
                                            <Plus size={18} />
                                        </span>
                                        <span className="text-xs font-bold text-brand-olive">Add New</span>
                                    </div>
                                </div>

                                {/* Custom Pet Addition Dialog/Form inline */}
                                {isAddingCustomPet && (
                                    <div className="p-6 bg-white border border-slate-100 rounded-[2rem] shadow-sm space-y-5 max-w-md">
                                        <h4 className="text-sm font-bold text-brand-olive font-serif">Add a New Pet</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pet Name</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={customPetForm.name}
                                                    onChange={(e) => setCustomPetForm({ ...customPetForm, name: e.target.value })}
                                                    placeholder="e.g. Rocky"
                                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Breed / Type</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={customPetForm.breed}
                                                    onChange={(e) => setCustomPetForm({ ...customPetForm, breed: e.target.value })}
                                                    placeholder="e.g. Beagle"
                                                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                                />
                                            </div>
                                        </div>
                                        <div className="flex space-x-2.5 justify-end text-xs font-bold">
                                            <button
                                                type="button"
                                                onClick={() => setIsAddingCustomPet(false)}
                                                className="px-4 py-2 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (customPetForm.name && customPetForm.breed) {
                                                        const newPet = {
                                                            id: `custom-${Date.now()}`,
                                                            name: customPetForm.name,
                                                            breed: customPetForm.breed,
                                                            type: customPetForm.breed.toLowerCase().includes('cat') ? 'Cat' : 'Dog',
                                                            avatar: customPetForm.breed.toLowerCase().includes('cat') 
                                                                ? 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=150'
                                                                : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=150'
                                                        };
                                                        setCustomPets([...customPets, newPet]);
                                                        setSelectedPetId(newPet.id);
                                                        setCustomPetForm({ name: '', breed: '' });
                                                        setIsAddingCustomPet(false);
                                                    }
                                                }}
                                                className="px-4 py-2 bg-brand-olive text-white rounded-lg hover:bg-brand-olive-hover cursor-pointer"
                                            >
                                                Add Pet
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="pt-6 flex items-center justify-between border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setIsWritingReviewWizard(false)}
                                        className="text-slate-400 font-bold hover:text-slate-600 text-xs sm:text-sm transition-colors cursor-pointer"
                                    >
                                        Discard Draft
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(2)}
                                        className="px-8 py-3.5 bg-brand-olive hover:bg-brand-olive-hover text-white font-bold rounded-full shadow-lg shadow-brand-olive/10 text-xs sm:text-sm transition-all cursor-pointer"
                                    >
                                        Continue to Review
                                    </button>
                                </div>
                            </div>
                        )}

                        {wizardStep === 2 && (
                            <div className="space-y-8">
                                
                                {/* Overall Satisfaction block */}
                                <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm space-y-6 text-center">
                                    <div className="space-y-2">
                                        <h3 className="text-xl sm:text-2xl font-bold font-serif text-brand-olive">Overall Satisfaction</h3>
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">How would you rate your recent experience?</p>
                                    </div>

                                    {/* Big Stars */}
                                    <div className="flex justify-center space-x-2 text-yellow-500">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <button
                                                key={star}
                                                type="button"
                                                onClick={() => setReviewRatings({ ...reviewRatings, overall: star })}
                                                className="focus:outline-none cursor-pointer transition-transform hover:scale-110"
                                            >
                                                <Star
                                                    size={32}
                                                    fill={star <= reviewRatings.overall ? "currentColor" : "none"}
                                                    className="text-yellow-500"
                                                />
                                            </button>
                                        ))}
                                    </div>

                                    {/* Sub-ratings Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-slate-50 text-left">
                                        
                                        {/* Vet Expertise */}
                                        <div className="space-y-2">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Vet Expertise</span>
                                            <div className="flex items-center space-x-1 text-yellow-500">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setReviewRatings({ ...reviewRatings, expertise: star })}
                                                        className="focus:outline-none cursor-pointer"
                                                    >
                                                        <Star
                                                            size={16}
                                                            fill={star <= reviewRatings.expertise ? "currentColor" : "none"}
                                                            className="text-yellow-500"
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Clinic Cleanliness */}
                                        <div className="space-y-2">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Clinic Cleanliness</span>
                                            <div className="flex items-center space-x-1 text-yellow-500">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setReviewRatings({ ...reviewRatings, cleanliness: star })}
                                                        className="focus:outline-none cursor-pointer"
                                                    >
                                                        <Star
                                                            size={16}
                                                            fill={star <= reviewRatings.cleanliness ? "currentColor" : "none"}
                                                            className="text-yellow-500"
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Staff Kindness */}
                                        <div className="space-y-2">
                                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Staff Kindness</span>
                                            <div className="flex items-center space-x-1 text-yellow-500">
                                                {[1, 2, 3, 4, 5].map((star) => (
                                                    <button
                                                        key={star}
                                                        type="button"
                                                        onClick={() => setReviewRatings({ ...reviewRatings, kindness: star })}
                                                        className="focus:outline-none cursor-pointer"
                                                    >
                                                        <Star
                                                            size={16}
                                                            fill={star <= reviewRatings.kindness ? "currentColor" : "none"}
                                                            className="text-yellow-500"
                                                        />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                    </div>

                                </div>

                                {/* Share experience comment text area */}
                                <div className="space-y-2.5">
                                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Share your experience</label>
                                    <textarea
                                        rows="5"
                                        value={reviewComment}
                                        onChange={(e) => setReviewComment(e.target.value)}
                                        placeholder={`Describe the visit, the quality of care ${selectedPet.name} received, and anything else you'd like others to know...`}
                                        className="w-full p-5 bg-white border border-slate-200 rounded-[2rem] text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-olive transition-all placeholder:text-slate-400 shadow-sm"
                                    ></textarea>
                                </div>

                                {/* Bottom Upload Photos & Recommendation row */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                                    
                                    {/* Upload box */}
                                    <div className="space-y-2.5">
                                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Upload Photos</label>
                                        <div className="relative border-2 border-dashed border-slate-200 hover:border-brand-olive bg-white rounded-[2rem] p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all shadow-sm group min-h-[120px]">
                                            <input 
                                                type="file" 
                                                accept="image/*"
                                                multiple
                                                onChange={(e) => {
                                                    const files = Array.from(e.target.files);
                                                    const previews = files.map(file => URL.createObjectURL(file));
                                                    setUploadedPhotos([...uploadedPhotos, ...previews]);
                                                }}
                                                className="absolute inset-0 opacity-0 cursor-pointer" 
                                            />
                                            <Camera size={24} className="text-slate-400 mb-2 group-hover:scale-105 transition-transform" />
                                            <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Click to browse or drag and drop</span>
                                            <span className="text-[8px] text-slate-400 uppercase tracking-widest mt-1">PNG, JPG up to 10MB</span>
                                        </div>

                                        {/* Image Previews */}
                                        {uploadedPhotos.length > 0 && (
                                            <div className="flex flex-wrap gap-2 pt-2">
                                                {uploadedPhotos.map((url, i) => (
                                                    <div key={i} className="relative w-12 h-12 rounded-lg overflow-hidden border border-slate-200 shadow-sm bg-slate-50">
                                                        <img src={url} alt={`upload-${i}`} className="w-full h-full object-cover" />
                                                        <button 
                                                            type="button"
                                                            onClick={() => setUploadedPhotos(uploadedPhotos.filter((_, idx) => idx !== i))}
                                                            className="absolute top-0 right-0 bg-red-500 text-white text-[8px] p-0.5 rounded-bl hover:bg-red-600 focus:outline-none cursor-pointer"
                                                        >
                                                            ✕
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Recommend toggle */}
                                    <div className="space-y-2.5">
                                        <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Would you recommend this clinic?</label>
                                        <div className="flex space-x-3.5">
                                            <button
                                                type="button"
                                                onClick={() => setRecommendClinic('yes')}
                                                className={`flex-1 py-3.5 px-5 rounded-[2rem] font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer border ${
                                                    recommendClinic === 'yes'
                                                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-700 shadow-sm'
                                                        : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                                                }`}
                                            >
                                                <ThumbsUp size={14} className={recommendClinic === 'yes' ? 'fill-current' : ''} />
                                                <span>Yes</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setRecommendClinic('no')}
                                                className={`flex-1 py-3.5 px-5 rounded-[2rem] font-bold text-xs flex items-center justify-center space-x-2 transition-all cursor-pointer border ${
                                                    recommendClinic === 'no'
                                                        ? 'bg-rose-500/10 border-rose-500 text-rose-700 shadow-sm'
                                                        : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                                                }`}
                                            >
                                                <ThumbsDown size={14} className={recommendClinic === 'no' ? 'fill-current' : ''} />
                                                <span>No</span>
                                            </button>
                                        </div>
                                    </div>

                                </div>

                                <div className="pt-6 flex items-center justify-between border-t border-slate-100">
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(1)}
                                        className="text-slate-400 font-bold hover:text-slate-600 text-xs sm:text-sm transition-colors cursor-pointer"
                                    >
                                        Back
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setWizardStep(3)}
                                        className="px-8 py-3.5 bg-brand-olive hover:bg-brand-olive-hover text-white font-bold rounded-full shadow-lg shadow-brand-olive/10 text-xs sm:text-sm transition-all cursor-pointer"
                                    >
                                        Preview & Submit
                                    </button>
                                </div>

                            </div>
                        )}

                        {wizardStep === 3 && (
                            <div className="space-y-8 text-center sm:text-left">
                                
                                {/* Checked Success Icon and text */}
                                <div className="space-y-4 flex flex-col items-center sm:items-start">
                                    <span className="w-16 h-16 bg-[#EAF1ED] text-brand-olive rounded-full flex items-center justify-center border border-brand-light-green shadow-sm">
                                        <svg className="w-8 h-8 text-[#34A853] fill-current" viewBox="0 0 24 24">
                                            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                                        </svg>
                                    </span>
                                    
                                    <h2 className="text-3xl sm:text-4xl font-bold font-serif text-brand-olive leading-tight">
                                        Thank you for your feedback!
                                    </h2>
                                    
                                    <p className="text-slate-500 text-xs sm:text-sm max-w-xl leading-relaxed">
                                        Your review for Dr. Niluka Fernando has been submitted and is currently being verified by our clinical team. It will be live on the community page within 24 hours.
                                    </p>
                                </div>

                                {/* Review Summary Card */}
                                <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm max-w-md w-full text-left space-y-4">
                                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                        Review Summary
                                    </span>
                                    
                                    <div className="flex items-center space-x-3">
                                        <img 
                                            src={submittedWizardSummary?.avatar_url || selectedPet.avatar} 
                                            alt={selectedPet.name} 
                                            className="w-10 h-10 rounded-full object-cover border border-brand-light-green bg-slate-50" 
                                        />
                                        <div>
                                            <h4 className="text-xs sm:text-sm font-extrabold text-brand-olive leading-tight">
                                                {selectedPet.name}
                                            </h4>
                                            <div className="flex space-x-0.5 text-yellow-500 mt-1">
                                                {Array.from({ length: submittedWizardSummary?.rating || reviewRatings.overall }).map((_, i) => (
                                                    <Star key={i} size={11} fill="currentColor" />
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <p className="text-slate-500 text-xs italic leading-relaxed">
                                        {submittedWizardSummary?.comment || `"${reviewComment || 'Buddy received excellent care. Dr. Niluka was very patient and thorough during the examination...'}"`}
                                    </p>
                                </div>

                            </div>
                        )}
                    </div>

                    {/* Right Column (Sidebar widget cards): span 4 */}
                    <div className="lg:col-span-4 space-y-6">
                        
                        {/* Doctor Card widget */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden text-center flex flex-col justify-between">
                            
                            {/* Clinic Reception header image */}
                            <div className="h-28 w-full bg-slate-100 relative">
                                <img 
                                    src="https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&q=80&w=400" 
                                    alt="Clinic Reception" 
                                    className="w-full h-full object-cover" 
                                />
                                <div className="absolute inset-0 bg-brand-olive/10"></div>
                            </div>
                            
                            {/* Doctor Avatar overlapping */}
                            <div className="relative -mt-10 mb-2 flex justify-center">
                                <div className="w-20 h-20 rounded-full overflow-hidden border-4 border-white shadow-md bg-white">
                                    <img 
                                        src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150" 
                                        alt="Dr. Niluka Fernando" 
                                        className="w-full h-full object-cover" 
                                    />
                                </div>
                            </div>

                            <div className="px-6 pb-6 space-y-3">
                                <span className="inline-block px-3 py-1 bg-[#EAF1ED] text-brand-olive rounded-full text-[9px] font-extrabold uppercase tracking-widest">
                                    Reviewing
                                </span>
                                
                                <h3 className="text-sm sm:text-base font-extrabold font-serif text-brand-olive leading-snug">
                                    Dr. Niluka Fernando
                                </h3>

                                <div className="flex items-center justify-center space-x-1.5 text-xs text-slate-400 font-bold">
                                    <MapPin size={12} className="text-slate-400 shrink-0" />
                                    <span>Animal Care Clinic, Colombo</span>
                                </div>

                                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-center space-x-1 text-[9px] font-bold text-emerald-600 uppercase tracking-widest">
                                    <CheckCircle2 size={12} className="text-[#34A853] fill-current text-white shrink-0" />
                                    <span>Verified Visit</span>
                                </div>
                            </div>

                        </div>

                        {/* If step 3, show Back to Dashboard link. Else show Review Tips */}
                        {wizardStep === 3 ? (
                            <div className="pt-10 text-center lg:text-left">
                                <button
                                    onClick={() => {
                                        setIsWritingReviewWizard(false);
                                        setWizardStep(1);
                                        setSelectedPetId('pet-1');
                                        setReviewRatings({ overall: 4, expertise: 4, cleanliness: 5, kindness: 3 });
                                        setRecommendClinic('yes');
                                        setUploadedPhotos([]);
                                        setReviewComment('');
                                        setSubmittedWizardSummary(null);
                                    }}
                                    className="text-slate-500 font-bold hover:text-brand-olive hover:underline text-sm transition-all cursor-pointer"
                                >
                                    Back to Dashboard
                                </button>
                            </div>
                        ) : (
                            <div className="bg-brand-olive text-white p-8 rounded-[2rem] shadow-lg text-left space-y-5">
                                <div className="flex items-center space-x-2.5">
                                    <span className="p-2 bg-white/10 rounded-xl text-[#99F6E4] flex items-center justify-center">
                                        <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                            <path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-2.3l-.85-.6C8.29 12.05 7.5 10.6 7.5 9c0-2.48 2.02-4.5 4.5-4.5s4.5 2.02 4.5 4.5c0 1.6-.79 3.05-2.15 4.1z" />
                                        </svg>
                                    </span>
                                    <h4 className="text-xs sm:text-sm font-extrabold uppercase tracking-wider">Review Tips</h4>
                                </div>
                                <ul className="space-y-3.5 text-[#98B3A7] text-xs leading-relaxed list-disc pl-4 font-bold">
                                    <li>Describe specific care steps taken during {selectedPet.name}'s visit.</li>
                                    <li>Mention the clinic's environment and wait times.</li>
                                    <li>Be honest and detailed—it helps other pet parents!</li>
                                    <li>Avoid sharing sensitive personal information.</li>
                                </ul>
                            </div>
                        )}

                    </div>

                </div>

            </div>
        );
    };

    const renderReviewsDashboard = () => (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 text-left font-sans bg-[#FAF8F5]">
            
            {/* Top row heading and score summary */}
            <div className="grid md:grid-cols-12 gap-8 items-start pt-6">
                
                {/* Heading Left */}
                <div className="md:col-span-8 space-y-4">
                    <div className="inline-flex items-center space-x-1.5 bg-[#EAF1ED] px-4 py-1.5 rounded-full text-xs font-bold text-brand-olive tracking-wide">
                        <span className="uppercase tracking-wider">Trusted by 5,000+ Pet Owners</span>
                    </div>
                    
                    <h1 className="text-4xl sm:text-5xl font-bold font-serif text-brand-olive leading-tight tracking-tight">
                        Community Trust &<br />Medical Excellence.
                    </h1>
                    
                    <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl">
                        Hear from thousands of pet parents who have experienced the Pet Care Hub difference. We blend advanced clinical expertise with organic warmth to ensure every tail wags with health.
                    </p>
                </div>

                {/* Score stats widget card on Right */}
                <div className="md:col-span-4 bg-white p-7 rounded-[2rem] border border-slate-100 shadow-sm space-y-5 text-center max-w-sm ml-auto w-full">
                    {/* Stars */}
                    <div className="flex justify-center space-x-1 text-yellow-500">
                        {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} size={22} fill="currentColor" className="text-yellow-500" />
                        ))}
                    </div>
                    <div>
                        <h2 className="text-4xl font-extrabold text-brand-olive font-serif">4.9/5</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Overall Satisfaction</p>
                    </div>

                    <div className="border-t border-slate-50 pt-4 grid grid-cols-2 gap-4">
                        <div className="text-center">
                            <p className="text-lg font-bold text-brand-olive font-serif">5.2k+</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Reviews</p>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-brand-olive font-serif">98%</p>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Return Rate</p>
                        </div>
                    </div>
                </div>

            </div>

            {/* Live Filter & Search Row */}
            <div className="bg-[#FAF7F2] p-4.5 rounded-[2rem] border border-brand-light-green/30 flex flex-col md:flex-row gap-4 items-center justify-between shadow-inner">
                
                {/* Search Bar Input */}
                <div className="relative w-full md:max-w-xs">
                    <input
                        type="text"
                        placeholder="Search experiences..."
                        value={reviewSearchQuery}
                        onChange={(e) => setReviewSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white rounded-full border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-medium"
                    />
                    <Search className="absolute left-3.5 top-3.5 text-slate-400" size={14} />
                </div>

                {/* Dropdowns */}
                <div className="flex flex-wrap gap-3.5 w-full md:w-auto items-center">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider hidden lg:inline">Filter By:</span>
                    
                    {/* Dropdown 1: Pet Type */}
                    <select
                        value={selectedPetType}
                        onChange={(e) => setSelectedPetType(e.target.value)}
                        className="px-4 py-2.5 bg-white border border-slate-200 rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-olive cursor-pointer"
                    >
                        <option>All Pet Types</option>
                        <option>Dog</option>
                        <option>Cat</option>
                        <option>Bird</option>
                        <option>Other</option>
                    </select>

                    {/* Dropdown 2: Services */}
                    <select
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="px-4 py-2.5 bg-white border border-slate-200 rounded-full text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-olive cursor-pointer"
                    >
                        <option>All Services</option>
                        <option>General Checkup</option>
                        <option>Digital Records</option>
                        <option>Symptom Checker</option>
                        <option>Specialist Consult</option>
                        <option>Internal Insights</option>
                    </select>

                    {/* Advanced filter button */}
                    <button className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-full text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer ml-auto md:ml-0">
                        <SlidersHorizontal size={13} className="text-slate-600" />
                        <span>Advanced</span>
                    </button>
                </div>

            </div>

            {/* Grid display reviews */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Dynamically list filtered reviewers */}
                {filteredReviews.map((rev) => (
                    <div key={rev.id || rev.reviewer_name} className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col justify-between space-y-6 hover:shadow-md transition-shadow">
                        
                        <div className="space-y-4">
                            {/* Author Details row */}
                            <div className="flex items-center space-x-3">
                                <img 
                                    src={rev.avatar_url} 
                                    alt={rev.reviewer_name} 
                                    className="w-10 h-10 rounded-full object-cover border border-brand-light-green" 
                                    onError={(e) => e.target.src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"}
                                />
                                <div>
                                    <h4 className="text-xs sm:text-sm font-bold text-brand-olive font-serif leading-tight inline-flex items-center space-x-1">
                                        <span>{rev.reviewer_name}</span>
                                        {rev.verified && <CheckCircle2 size={12} className="text-[#34A853] fill-current text-white shrink-0" />}
                                    </h4>
                                    <p className="text-[10px] text-slate-400 font-semibold leading-tight">{rev.role}</p>
                                </div>
                            </div>

                            {/* Stars */}
                            <div className="flex items-center space-x-0.5 text-yellow-500">
                                {Array.from({ length: rev.rating }).map((_, i) => (
                                    <Star key={i} size={14} fill="currentColor" />
                                ))}
                            </div>

                            {/* Comment */}
                            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic">
                                {rev.comment}
                            </p>
                        </div>

                        {/* Card bottom details */}
                        <div className="flex justify-between items-center text-[10px] font-bold text-slate-400 border-t border-slate-50 pt-4">
                            <span className="uppercase tracking-wider text-slate-400">{rev.category}</span>
                            <span>{rev.date}</span>
                        </div>

                    </div>
                ))}

                {/* Card 6: Dashed "+" Card to Share Experience */}
                <div 
                    onClick={() => { setIsWritingReviewWizard(true); setWizardStep(1); }}
                    className="border-2 border-dashed border-slate-200 hover:border-brand-olive hover:bg-brand-light-green/20 rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center space-y-4 cursor-pointer transition-all duration-300 min-h-[250px]"
                >
                    <span className="p-4 bg-[#EAF1ED]/40 text-brand-olive rounded-full group-hover:scale-105 transition-transform">
                        <Plus size={24} />
                    </span>
                    <div>
                        <h3 className="text-sm sm:text-base font-bold text-brand-olive font-serif">Share Your Experience</h3>
                        <p className="text-slate-500 text-xs mt-1.5 leading-relaxed max-w-[200px]">
                            Help other pet parents by sharing your clinical journey with PawCare.
                        </p>
                    </div>
                    <button 
                        type="button"
                        className="text-brand-olive font-extrabold text-xs underline uppercase tracking-wider"
                    >
                        Write Review
                    </button>
                </div>

            </div>

            {/* Bottom Call To Action Banner */}
            <div className="bg-brand-stats-green text-white p-8 sm:p-12 rounded-[2.5rem] shadow-lg flex flex-col md:flex-row items-center justify-between gap-6 mt-12">
                <div className="space-y-2 max-w-xl">
                    <h3 className="text-2xl sm:text-3xl font-bold font-serif">Your Voice Matters.</h3>
                    <p className="text-[#98B3A7] text-xs sm:text-sm leading-relaxed">
                        Help us maintain clinical excellence in pet care. Share your story and help thousands of other pet owners make informed decisions.
                    </p>
                </div>
                <button 
                    onClick={() => { setIsWritingReviewWizard(true); setWizardStep(1); }}
                    className="px-8 py-4 bg-[#99F6E4] hover:bg-[#5eead4] text-brand-olive font-bold rounded-full shadow-md transition-colors text-sm cursor-pointer whitespace-nowrap"
                >
                    Write a Review
                </button>
            </div>

            {/* Overlay Write Review Modal */}
            {isWriteReviewModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setIsWriteReviewModalOpen(false)}></div>
                    <div className="relative max-w-lg w-full bg-white rounded-[2.5rem] shadow-2xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto z-50 border border-slate-100 text-left">
                        <button 
                            onClick={() => setIsWriteReviewModalOpen(false)} 
                            className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 p-2 rounded-lg bg-slate-50 cursor-pointer"
                        >
                            ✕
                        </button>
                        
                        <div className="space-y-1 mb-6">
                            <h3 className="text-xl sm:text-2xl font-bold font-serif text-brand-olive">Write a Review</h3>
                            <p className="text-slate-500 text-xs">Share your experience with our veterinary clinic.</p>
                        </div>

                        <form onSubmit={handleWriteReviewSubmit} className="space-y-4 font-sans">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Name</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. John Doe"
                                        value={writeReviewForm.reviewer_name}
                                        onChange={(e) => setWriteReviewForm({ ...writeReviewForm, reviewer_name: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pet's Name</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. Rocky"
                                        value={writeReviewForm.pet_name}
                                        onChange={(e) => setWriteReviewForm({ ...writeReviewForm, pet_name: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Pet Type</label>
                                    <select
                                        value={writeReviewForm.pet_type}
                                        onChange={(e) => setWriteReviewForm({ ...writeReviewForm, pet_type: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none cursor-pointer font-semibold"
                                    >
                                        <option>Dog</option>
                                        <option>Cat</option>
                                        <option>Bird</option>
                                        <option>Other</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Service Category</label>
                                    <select
                                        value={writeReviewForm.category}
                                        onChange={(e) => setWriteReviewForm({ ...writeReviewForm, category: e.target.value })}
                                        className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none cursor-pointer font-semibold"
                                    >
                                        <option>General Checkup</option>
                                        <option>Digital Records</option>
                                        <option>Symptom Checker</option>
                                        <option>Specialist Consult</option>
                                        <option>Internal Insights</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Star Rating (1-5)</label>
                                <div className="flex items-center space-x-2">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setWriteReviewForm({ ...writeReviewForm, rating: star })}
                                            className="text-yellow-500 focus:outline-none cursor-pointer"
                                        >
                                            <Star 
                                                size={24} 
                                                fill={star <= writeReviewForm.rating ? "currentColor" : "none"} 
                                                className="text-yellow-500"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Review Comment</label>
                                <textarea
                                    required
                                    rows="4"
                                    placeholder="Write your review here..."
                                    value={writeReviewForm.comment}
                                    onChange={(e) => setWriteReviewForm({ ...writeReviewForm, comment: e.target.value })}
                                    className="w-full px-4 py-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive"
                                ></textarea>
                            </div>

                            <button 
                                type="submit" 
                                className="w-full py-3.5 bg-brand-olive hover:bg-brand-olive-hover text-white font-bold rounded-full shadow-lg shadow-brand-olive/10 transition-all text-xs cursor-pointer"
                            >
                                Submit Review
                            </button>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );

    // RENDER: Editorial Blogs Listing Page
    const renderBlogsListing = () => {
        const allBlogs = blogs.length > 0 ? blogs : defaultBlogs;
        const featuredBlog = allBlogs.find(b => b.featured) || allBlogs[0];
        const gridBlogs = allBlogs.filter(b => b.id !== featuredBlog.id);

        // Filter and Search grid blogs
        const getFilteredBlogs = () => {
            const blogsToFilter = selectedBlogCategory === 'All Articles' ? gridBlogs : allBlogs;
            return blogsToFilter.filter(blog => {
                const matchesCategory = selectedBlogCategory === 'All Articles' || blog.category.toLowerCase() === selectedBlogCategory.toLowerCase();
                const matchesQuery = 
                    blog.title.toLowerCase().includes(blogSearchQuery.toLowerCase()) ||
                    blog.summary.toLowerCase().includes(blogSearchQuery.toLowerCase()) ||
                    blog.category.toLowerCase().includes(blogSearchQuery.toLowerCase());
                return matchesCategory && matchesQuery;
            });
        };
        const filteredGridBlogs = getFilteredBlogs();

        const categoriesList = ['All Articles', 'Puppy Care', 'Nutrition', 'Seasonal Health', 'Vet Insights'];

        const getDisplayCategory = (cat) => {
            if (cat === 'Seasonal Health') return 'SEASONAL';
            if (cat === 'Preventative Health') return 'PREVENTION';
            return cat.toUpperCase();
        };

        const handleSubscribe = (e) => {
            e.preventDefault();
            if (subscribedEmail) {
                setSubscriptionSuccess(true);
                setTimeout(() => {
                    setSubscriptionSuccess(false);
                    setSubscribedEmail('');
                }, 5000);
            }
        };

        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 text-left font-sans bg-[#FAF8F5]">
                
                {/* 1. Featured Article Hero Split Card */}
                {featuredBlog && selectedBlogCategory === 'All Articles' && (
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden card-hover">
                        <div className="grid md:grid-cols-12 gap-8 items-center p-6 sm:p-8">
                            
                            {/* Hero Left: Image */}
                            <div className="md:col-span-7 relative rounded-3xl overflow-hidden aspect-[16/10] bg-slate-100 shadow-sm">
                                <img 
                                    src={featuredBlog.image_path} 
                                    alt={featuredBlog.title} 
                                    className="w-full h-full object-cover hover:scale-102 transition-transform duration-500" 
                                    onError={(e) => e.target.src = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=600"}
                                />
                                <span className="absolute top-4 left-4 bg-brand-olive text-white text-[10px] font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-sm flex items-center space-x-1">
                                    <span className="w-1.5 h-1.5 bg-[#34A853] rounded-full inline-block animate-pulse"></span>
                                    <span>VET VERIFIED</span>
                                </span>
                            </div>

                            {/* Hero Right: Details */}
                            <div className="md:col-span-5 space-y-5">
                                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                                    <span>{getDisplayCategory(featuredBlog.category)}</span>
                                    <span>&bull;</span>
                                    <span>{featuredBlog.read_time}</span>
                                </div>
                                
                                <h2 
                                    onClick={() => setSelectedBlog(featuredBlog)}
                                    className="text-2xl sm:text-3.5xl font-bold font-serif text-brand-olive leading-tight hover:text-brand-olive-hover cursor-pointer"
                                >
                                    {featuredBlog.title}
                                </h2>
                                
                                <p className="text-slate-500 text-xs sm:text-sm leading-relaxed">
                                    {featuredBlog.summary}
                                </p>

                                <button 
                                    onClick={() => setSelectedBlog(featuredBlog)}
                                    className="px-6 py-3.5 bg-brand-olive hover:bg-brand-olive-hover text-white font-bold rounded-full shadow-md transition-all text-xs flex items-center space-x-2 cursor-pointer border-0"
                                >
                                    <span>Read Full Story</span>
                                    <span>➔</span>
                                </button>
                            </div>

                        </div>
                    </div>
                )}

                {/* 2. Filter Category Pills & Search Row */}
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between pt-4">
                    {/* Categories Row */}
                    <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
                        {categoriesList.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setSelectedBlogCategory(cat)}
                                className={`px-5 py-2.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                                    selectedBlogCategory === cat
                                        ? 'bg-brand-olive text-white shadow-sm'
                                        : 'bg-white hover:bg-slate-50 border border-slate-200 text-slate-500'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Search Field */}
                    <div className="relative w-full md:max-w-xs">
                        <input
                            type="text"
                            placeholder="Search the journal..."
                            value={blogSearchQuery}
                            onChange={(e) => setBlogSearchQuery(e.target.value)}
                            className="w-full pl-4 pr-10 py-2.5 bg-white rounded-full border border-slate-200 text-xs focus:outline-none focus:ring-1 focus:ring-brand-olive font-medium"
                        />
                        <Search className="absolute right-3.5 top-3 text-slate-400" size={14} />
                    </div>
                </div>

                {/* 3. 6-Card Article Grid */}
                {filteredGridBlogs.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {filteredGridBlogs.map((blog) => (
                            <article key={blog.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all duration-300">
                                
                                {/* Card Top Image */}
                                <div className="h-56 w-full overflow-hidden bg-slate-100 relative">
                                    <img 
                                        src={blog.image_path} 
                                        alt={blog.title} 
                                        className="w-full h-full object-cover hover:scale-102 transition-transform duration-500" 
                                        onError={(e) => e.target.src = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400"}
                                    />
                                    <span className="absolute top-4 left-4 bg-brand-olive text-white text-[9px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm">
                                        {getDisplayCategory(blog.category)}
                                    </span>
                                </div>

                                {/* Card Body */}
                                <div className="p-7 space-y-4 flex-1 flex flex-col justify-between">
                                    <div className="space-y-3">
                                        <div className="flex items-center space-x-1 text-[9px] font-bold text-[#059669] uppercase tracking-widest">
                                            <CheckCircle2 size={12} className="text-[#34A853] fill-current text-white shrink-0" />
                                            <span>VET VERIFIED</span>
                                        </div>
                                        
                                        <h3 
                                            onClick={() => setSelectedBlog(blog)}
                                            className="text-base sm:text-lg font-bold text-brand-olive font-serif leading-snug hover:text-brand-olive-hover cursor-pointer line-clamp-2"
                                        >
                                            {blog.title}
                                        </h3>
                                        
                                        <p className="text-slate-500 text-xs leading-relaxed line-clamp-3">
                                            {blog.summary}
                                        </p>
                                    </div>

                                    {/* Card Footer row */}
                                    <div className="flex justify-between items-center text-[10px] font-bold border-t border-slate-50 pt-4 mt-2">
                                        <button 
                                            onClick={() => setSelectedBlog(blog)}
                                            className="text-brand-olive hover:text-brand-olive-hover hover:underline flex items-center space-x-1.5 cursor-pointer border-0 bg-transparent"
                                        >
                                            <span>Read More</span>
                                            <span>➔</span>
                                        </button>
                                        <span className="text-slate-400 uppercase tracking-widest">{blog.read_time}</span>
                                    </div>
                                </div>

                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="py-20 text-center bg-white border border-slate-100 rounded-[2.5rem] w-full">
                        <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No articles found matching search criteria.</p>
                    </div>
                )}

                {/* 4. Stay Informed Subscription Banner */}
                <div className="bg-brand-stats-green text-white p-8 sm:p-12 rounded-[2.5rem] shadow-lg flex flex-col md:flex-row items-center justify-between gap-8 mt-12">
                    <div className="space-y-2 max-w-xl text-left">
                        <h3 className="text-2.5xl sm:text-3.5xl font-bold font-serif text-white">Stay Informed. Stay Calm.</h3>
                        <p className="text-[#98B3A7] text-xs sm:text-sm leading-relaxed">
                            Join 5,000+ pet owners receiving our weekly clinical insights and seasonal health reminders directly from our lead veterinarians.
                        </p>
                    </div>
                    
                    {subscriptionSuccess ? (
                        <div className="p-4 bg-emerald-500/10 border border-emerald-400/20 text-[#2DD4BF] text-xs font-bold rounded-2xl flex items-center space-x-2 shrink-0 md:max-w-md w-full">
                            <CheckCircle2 size={16} />
                            <span>Thank you! You have subscribed to our clinical newsletter.</span>
                        </div>
                    ) : (
                        <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row w-full md:max-w-md gap-3">
                            <input 
                                type="email"
                                required
                                placeholder="Enter your email address"
                                value={subscribedEmail}
                                onChange={(e) => setSubscribedEmail(e.target.value)}
                                className="flex-1 px-5 py-3.5 bg-white/10 border border-white/15 rounded-full text-white text-xs placeholder:text-slate-400/80 focus:outline-none focus:ring-1 focus:ring-emerald-300 font-semibold"
                            />
                            <button type="submit" className="px-8 py-3.5 bg-[#99F6E4] hover:bg-[#5eead4] text-brand-olive font-bold rounded-full transition-colors text-xs cursor-pointer whitespace-nowrap border-0">
                                Subscribe
                            </button>
                        </form>
                    )}
                </div>

            </div>
        );
    };

    // RENDER: Editorial Blog Detail Article Page
    const renderBlogDetail = () => {
        if (!selectedBlog) return null;

        const allBlogs = blogs.length > 0 ? blogs : defaultBlogs;
        const relatedBlogs = allBlogs.filter(b => b.id !== selectedBlog.id).slice(0, 3);

        return (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 text-left font-sans bg-[#FAF8F5]">
                
                {/* 1. Breadcrumbs */}
                <div className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                    <button onClick={() => setCurrentTab('home')} className="hover:text-brand-olive cursor-pointer border-0 bg-transparent">Home</button>
                    <ChevronRight size={10} className="text-slate-300" />
                    <button onClick={() => setSelectedBlog(null)} className="hover:text-brand-olive cursor-pointer border-0 bg-transparent">Journal</button>
                    <ChevronRight size={10} className="text-slate-300" />
                    <span className="text-brand-olive">{selectedBlog.category}</span>
                </div>

                {/* 2. Article Title & Metadata Header */}
                <div className="space-y-6 max-w-4xl">
                    <h1 className="text-3.5xl sm:text-5xl font-bold font-serif text-brand-olive leading-tight tracking-tight">
                        {selectedBlog.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-4 sm:gap-6 border-b border-slate-100 pb-6 pt-2">
                        {/* Author Avatar Row */}
                        <div className="flex items-center space-x-3">
                            <img 
                                src={selectedBlog.author_avatar || "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150"} 
                                alt={selectedBlog.author_name} 
                                className="w-10 h-10 rounded-full object-cover border border-brand-light-green shadow-sm bg-slate-50"
                            />
                            <div>
                                <h4 className="text-xs sm:text-sm font-bold text-brand-olive leading-tight">
                                    {selectedBlog.author_name}
                                </h4>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{selectedBlog.author_role || 'Attending Physician'}</p>
                            </div>
                        </div>

                        <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

                        {/* Reading Time Info */}
                        <div className="flex items-center space-x-2 text-xs text-slate-400 font-bold uppercase tracking-wider">
                            <Clock size={14} className="text-slate-400" />
                            <span>{selectedBlog.read_time}</span>
                        </div>

                        <div className="h-6 w-px bg-slate-200 hidden sm:block"></div>

                        {/* Verified Stamp */}
                        <div className="inline-flex items-center space-x-1.5 bg-[#EAF1ED] px-4 py-1.5 rounded-full text-[9px] font-extrabold text-brand-olive tracking-widest uppercase">
                            <CheckCircle2 size={12} className="text-[#34A853] fill-current text-white shrink-0" />
                            <span>Vet Verified</span>
                        </div>
                    </div>
                </div>

                {/* 3. Hero Image Banner */}
                <div className="aspect-[21/9] w-full rounded-[2.5rem] overflow-hidden bg-slate-100 shadow-sm border border-white/20">
                    <img 
                        src={selectedBlog.image_path} 
                        alt={selectedBlog.title} 
                        className="w-full h-full object-cover" 
                        onError={(e) => e.target.src = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=1000"}
                    />
                </div>

                {/* 4. Two Column Article Content Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                    
                    {/* Left Column (Article body): span 8 */}
                    <div className="lg:col-span-8 space-y-8">
                        
                        {/* Summary Lead paragraph */}
                        <p className="text-slate-700 text-sm sm:text-base font-semibold leading-relaxed">
                            {selectedBlog.summary}
                        </p>

                        {/* Section bodies */}
                        <div className="prose dark:prose-invert max-w-none text-slate-600 text-sm sm:text-base leading-relaxed space-y-6">
                            
                            <h3 className="text-lg sm:text-xl font-bold font-serif text-brand-olive pt-2">The Initial Consultation</h3>
                            <p>
                                Your first visit to the clinic should ideally occur within 48 to 72 hours of adoption. During this assessment, we perform a comprehensive "nose-to-tail" examination. This isn't just about vaccinations; it's about establishing a health baseline. We look at heart rhythm, joint stability, and dental alignment to catch congenital issues early.
                            </p>

                            {/* Quote Callout Box */}
                            <div className="bg-[#FAF7F2] p-6 rounded-[2rem] border-l-4 border-emerald-500 shadow-sm my-6 text-left">
                                <p className="text-brand-olive font-serif italic font-bold text-sm sm:text-base leading-relaxed">
                                    "Prevention is not just a medical strategy; it's the foundation of a decade-long partnership between you and your pet's biology."
                                </p>
                                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-2">
                                    — Clinical Tip from Dr. Perera
                                </span>
                            </div>

                            <h3 className="text-lg sm:text-xl font-bold font-serif text-brand-olive pt-2">Socialization Milestones</h3>
                            <p>
                                The "window of socialization" typically closes between 14 and 16 weeks. This period is biologically programmed for the brain to categorize experiences as "safe" or "dangerous." Clinical research suggests that positive exposure to diverse surfaces, sounds, and species during this phase reduces the risk of anxiety-related disorders in adulthood by up to 60%.
                            </p>

                            {/* Socialization Checklist */}
                            <div className="space-y-3.5 my-6 text-left">
                                <div className="flex items-start space-x-3 text-xs sm:text-sm font-semibold text-slate-600">
                                    <CheckCircle2 size={16} className="text-[#34A853] fill-current text-white shrink-0 mt-0.5" />
                                    <span>Weeks 8-10: Focus on varied household sounds (vacuum, doorbell) and indoor environments.</span>
                                </div>
                                <div className="flex items-start space-x-3 text-xs sm:text-sm font-semibold text-slate-600">
                                    <CheckCircle2 size={16} className="text-[#34A853] fill-current text-white shrink-0 mt-0.5" />
                                    <span>Weeks 10-12: Controlled introduction to vaccinated adult dogs and novel human appearances.</span>
                                </div>
                                <div className="flex items-start space-x-3 text-xs sm:text-sm font-semibold text-slate-600">
                                    <CheckCircle2 size={16} className="text-[#34A853] fill-current text-white shrink-0 mt-0.5" />
                                    <span>Weeks 12-16: Exploration of safe public spaces after the second round of Core Vaccinations.</span>
                                </div>
                            </div>

                            <h3 className="text-lg sm:text-xl font-bold font-serif text-brand-olive pt-2">Nutritional Essentials</h3>
                            <p>
                                Puppy nutrition requires a precise balance of Calcium and Phosphorus to ensure steady skeletal growth. Large breed puppies, in particular, require calorie-restricted formulas to prevent growing "too fast," which can lead to hip and elbow dysplasia later in life. Always look for AAFCO labeling specific to the "growth" stage.
                            </p>
                        </div>

                        {/* Article Tag Badges */}
                        <div className="flex flex-wrap gap-2 pt-6 border-t border-slate-100">
                            {(selectedBlog.tags || ['EXPERT ADVICE', 'PREVENTATIVE CARE']).map((tag) => (
                                <span 
                                    key={tag}
                                    className="px-4 py-1.5 bg-slate-100 text-slate-500 rounded-full text-[9px] font-bold uppercase tracking-widest"
                                >
                                    {tag}
                                </span>
                            ))}
                        </div>

                    </div>

                    {/* Right Column (Sidebar widgets): span 4 */}
                    <div className="lg:col-span-4 space-y-6">
                        
                        {/* Meet the Expert card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 text-center space-y-4">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block text-left">
                                Meet the Expert
                            </span>
                            
                            {/* Avatar centering */}
                            <div className="flex justify-center">
                                <img 
                                    src={selectedBlog.author_avatar || "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150"} 
                                    alt={selectedBlog.author_name} 
                                    className="w-20 h-20 rounded-full object-cover border-4 border-brand-light-green shadow-sm bg-slate-50"
                                />
                            </div>

                            <div className="space-y-1">
                                <h4 className="text-sm sm:text-base font-bold font-serif text-brand-olive">
                                    {selectedBlog.author_name}
                                </h4>
                                <p className="text-[9px] text-[#34A853] font-extrabold uppercase tracking-widest leading-none">
                                    {selectedBlog.author_credentials || 'DVM, MEDICAL VETERINARIAN'}
                                </p>
                            </div>

                            <p className="text-slate-500 text-xs leading-relaxed font-medium">
                                {selectedBlog.author_bio || "Dedicated attending veterinarian sharing clinical expertise in preventative healthcare and diagnostics."}
                            </p>

                            <button className="text-xs font-bold text-brand-olive underline uppercase tracking-wider hover:text-brand-olive-hover cursor-pointer block mx-auto pt-1 border-0 bg-transparent">
                                View Full Profile ↗
                            </button>
                        </div>

                        {/* Related Articles Card */}
                        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm p-6 space-y-4">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block text-left">
                                Related Articles
                            </span>
                            
                            <div className="space-y-4">
                                {relatedBlogs.map((b) => (
                                    <div 
                                        key={b.id}
                                        onClick={() => setSelectedBlog(b)}
                                        className="flex items-center space-x-3.5 group cursor-pointer border-b border-slate-50 pb-3 last:border-0 last:pb-0"
                                    >
                                        <img 
                                            src={b.image_path} 
                                            alt={b.title} 
                                            className="w-12 h-12 rounded-xl object-cover shrink-0 bg-slate-100" 
                                            onError={(e) => e.target.src = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=100"}
                                        />
                                        <div className="text-left space-y-0.5">
                                            <h5 className="text-xs font-bold text-brand-olive font-serif leading-snug group-hover:text-brand-olive-hover line-clamp-2">
                                                {b.title}
                                            </h5>
                                            <span className="text-[8px] font-extrabold text-slate-400 uppercase tracking-widest block">
                                                {b.read_time}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Need Guidance CTA Card */}
                        <div className="bg-brand-olive text-white p-8 rounded-[2rem] shadow-lg text-left space-y-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full blur-xl -translate-y-4 translate-x-4"></div>
                            
                            <h4 className="text-sm sm:text-base font-bold font-serif text-white leading-tight">
                                Need Personalized Guidance?
                            </h4>
                            
                            <p className="text-[#98B3A7] text-xs leading-relaxed font-semibold">
                                Every puppy's clinical needs are unique based on breed, weight, and health history. Schedule a dedicated puppy wellness check today.
                            </p>
                        </div>

                    </div>

                </div>

            </div>
        );
    };

    // Switch case for loading specific tabs in home
    if (currentTab === 'blogs') {
        if (selectedBlog) {
            return renderBlogDetail();
        }
        return renderBlogsListing();
    }

    if (currentTab === 'vets') {
        if (isWritingReviewWizard) {
            return renderReviewWizard();
        }
        return renderReviewsDashboard();
    }

    return (
        <div ref={homeRef} className="space-y-16 md:space-y-24 pb-24 bg-brand-cream text-slate-800 font-sans">
            
            {/* HERO SECTION */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 md:pt-20">
                <div className="grid md:grid-cols-12 gap-12 items-center">
                    
                    {/* Hero Left: Text & Badges */}
                    <div className="md:col-span-7 space-y-6 text-left">
                        <div className="inline-flex items-center space-x-1.5 bg-[#EAF1ED] px-4 py-1.5 rounded-full text-xs font-bold text-brand-olive tracking-wide">
                            <span className="text-[#FF5A5F] text-xs">♥</span>
                            <span className="uppercase tracking-wider">Your Trusted Veterinary Partner</span>
                        </div>
                        
                        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-bold font-serif text-brand-olive leading-[1.1] tracking-tight">
                            Your Pet's Health,<br />
                            <span className="italic font-normal">Beautifully Managed.</span>
                        </h1>
                        
                        <p className="text-slate-600 text-base sm:text-lg leading-relaxed max-w-xl">
                            Experience a new standard of veterinary care. Dedicated checkups, professional medical clinic with fully digitized records, keeping your pet healthy, beautiful, and loved by our medical experts.
                        </p>
                        
                        <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                            <button 
                                onClick={() => setCurrentTab('login')} 
                                className="px-8 py-4 bg-brand-olive hover:bg-brand-olive-hover text-white font-semibold rounded-full shadow-lg shadow-brand-olive/10 transition-all text-sm cursor-pointer"
                            >
                                Book An Appointment
                            </button>
                            <button 
                                onClick={() => setCurrentTab('symptom-checker')} 
                                className="px-8 py-4 border border-slate-300 hover:border-brand-olive hover:text-brand-olive text-slate-600 font-semibold rounded-full transition-all text-sm cursor-pointer bg-white"
                            >
                                Try Symptom Checker
                            </button>
                        </div>
                        
                        {/* Users social proof */}
                        <div className="flex items-center space-x-3.5 pt-4">
                            <div className="flex -space-x-3">
                                <img className="w-10 h-10 rounded-full border-2 border-brand-cream object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" alt="Owner avatar 1" />
                                <img className="w-10 h-10 rounded-full border-2 border-brand-cream object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100" alt="Owner avatar 2" />
                                <img className="w-10 h-10 rounded-full border-2 border-brand-cream object-cover" src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" alt="Owner avatar 3" />
                            </div>
                            <p className="text-xs sm:text-sm text-slate-500 font-medium">
                                <span className="text-brand-olive font-bold">4,829+</span> Happy pets treated at our clinic.
                            </p>
                        </div>
                    </div>
                    
                    {/* Hero Right: Framed Dog Image */}
                    <div className="md:col-span-5 relative mt-6 md:mt-0">
                        {/* Shadow/Outline backing frame */}
                        <div className="absolute inset-0 bg-brand-light-green rounded-[2.5rem] rotate-3 scale-98 -z-10"></div>
                        <div className="relative overflow-hidden rounded-[2.5rem] border-4 border-white shadow-xl aspect-[4/5] bg-slate-100 max-w-sm mx-auto">
                            <img 
                                src="/hero_dog.png" 
                                alt="Happy Golden Retriever Portrait" 
                                className="w-full h-full object-cover" 
                                onError={(e) => {
                                    e.target.src = "https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=600";
                                }}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* STATS BANNER */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-brand-stats-green text-brand-light-green py-10 px-6 sm:px-12 rounded-[2.5rem] shadow-xl shadow-brand-olive/5">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
                        <div className="pt-4 md:pt-0">
                            <h3 className="text-4xl md:text-5xl font-bold text-white font-serif mb-1">250+</h3>
                            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#98B3A7] font-bold">Active Pet Owners</p>
                        </div>
                        <div className="pt-6 md:pt-0">
                            <h3 className="text-4xl md:text-5xl font-bold text-white font-serif mb-1">4.9</h3>
                            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#98B3A7] font-bold">Average Rating</p>
                        </div>
                        <div className="pt-6 md:pt-0">
                            <h3 className="text-4xl md:text-5xl font-bold text-white font-serif mb-1">5,200+</h3>
                            <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#98B3A7] font-bold">Completed Cases</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ABOUT SECTION */}
            <section ref={aboutRef} id="about-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid md:grid-cols-12 gap-12 md:gap-16 items-center">
                    
                    {/* About Left: Vet Photo & Badge */}
                    <div className="md:col-span-5 relative">
                        <div className="absolute inset-0 bg-brand-light-green rounded-[2.5rem] -rotate-3 scale-98 -z-10"></div>
                        <div className="relative overflow-hidden rounded-[2.5rem] border-4 border-white shadow-xl aspect-square bg-slate-100 max-w-sm mx-auto">
                            <img 
                                src="/vet_with_dog.png" 
                                alt="Female veterinarian holding dog" 
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    e.target.src = "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&q=80&w=600";
                                }}
                            />
                        </div>
                        
                        {/* Overlapping badge */}
                        <div className="absolute -bottom-4 -right-2 bg-white px-5 py-4 rounded-2xl shadow-xl flex items-center space-x-3 max-w-[210px] border border-brand-light-green">
                            <span className="p-2 bg-brand-light-green text-brand-olive rounded-full">
                                <CheckCircle2 size={18} className="fill-current text-white" />
                            </span>
                            <div>
                                <p className="text-xs font-extrabold text-brand-olive leading-tight">Trusted by Leading</p>
                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Veterinarians</p>
                            </div>
                        </div>
                    </div>

                    {/* About Right: Story Content */}
                    <div className="md:col-span-7 text-left space-y-5">
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Who We Are</span>
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-serif text-brand-olive leading-tight">
                            A Legacy of Love &<br />Medical Excellence.
                        </h2>
                        
                        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                            We've built a home team that is dedicated and ready to manage your pet's health with professional medical care. We've combined deep medical expertise with tech integration to make diagnostic checkups fast and accurate.
                        </p>
                        
                        <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                            Our mission is to empower pet owners with transparent diagnostic tools, keeping every cat, dog, rabbit, or bird healthy, active, and full of life.
                        </p>

                        {/* Vet Author Quote */}
                        <div className="flex items-center space-x-3.5 pt-6 border-t border-slate-100 max-w-md">
                            <img 
                                src="/dr_sarah_smith.png" 
                                alt="Dr. Sarah Smith Profile" 
                                className="w-12 h-12 rounded-full object-cover border-2 border-brand-light-green shadow-sm"
                                onError={(e) => {
                                    e.target.src = "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=150";
                                }}
                            />
                            <div>
                                <h5 className="text-sm font-bold text-brand-olive font-serif">Dr. Sarah Smith</h5>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Chief Attending Medical Officer</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ECOSYSTEM SERVICES SECTION */}
            <section ref={servicesRef} id="services-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
                    <h2 className="text-3xl sm:text-4xl font-bold font-serif text-brand-olive">
                        Complete Pet Care Ecosystem
                    </h2>
                    <p className="text-slate-500 text-sm sm:text-base leading-relaxed">
                        We focus on digital checkups, fast triage, and healthy diagnostic systems
                    </p>
                </div>
                
                {/* 3+2 Cards Layout in grid */}
                <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                    
                    {/* Card 1: Smart Booking */}
                    <div className="md:col-span-2 bg-brand-light-green/45 hover:bg-brand-light-green/90 p-8 rounded-[2rem] flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-left border border-white/20">
                        <div className="space-y-4">
                            <span className="p-3 bg-white text-brand-olive rounded-2xl shadow-sm inline-block">
                                <Calendar size={20} />
                            </span>
                            <h3 className="text-lg font-bold text-brand-olive font-serif">Smart Booking</h3>
                            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                                Schedule options, checkups, and consultations at your fingertips.
                            </p>
                        </div>
                    </div>
                    
                    {/* Card 2: Digital Records */}
                    <div className="md:col-span-2 bg-brand-light-green/45 hover:bg-brand-light-green/90 p-8 rounded-[2rem] flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-left border border-white/20">
                        <div className="space-y-4">
                            <span className="p-3 bg-white text-brand-olive rounded-2xl shadow-sm inline-block">
                                <Clipboard size={20} />
                            </span>
                            <h3 className="text-lg font-bold text-brand-olive font-serif">Digital Records</h3>
                            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                                Access vaccine records, medical histories, and diagnostics anytime, anywhere.
                            </p>
                        </div>
                    </div>
                    
                    {/* Card 3: Attending Doctors */}
                    <div className="md:col-span-2 bg-brand-light-green/45 hover:bg-brand-light-green/90 p-8 rounded-[2rem] flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-left border border-white/20">
                        <div className="space-y-4">
                            <span className="p-3 bg-white text-brand-olive rounded-2xl shadow-sm inline-block">
                                <Stethoscope size={20} />
                            </span>
                            <h3 className="text-lg font-bold text-brand-olive font-serif">Attending Doctors</h3>
                            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                                Browse and consult our leading experienced vets and specialists.
                            </p>
                        </div>
                    </div>
                    
                    {/* Row 2: Card 4: Smart Reminders (Bell) */}
                    <div className="md:col-span-3 bg-brand-light-green/45 hover:bg-brand-light-green/90 p-8 rounded-[2rem] flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-left border border-white/20">
                        <div className="space-y-4">
                            <span className="p-3 bg-white text-brand-olive rounded-2xl shadow-sm inline-block">
                                <Bell size={20} />
                            </span>
                            <h3 className="text-lg font-bold text-brand-olive font-serif">Smart Reminders</h3>
                            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                                Receive automatic alerts for vaccine schedules, checkups, and booster shots.
                            </p>
                        </div>
                    </div>
                    
                    {/* Card 5: 24/7 Emergency */}
                    <div className="md:col-span-3 bg-brand-light-green/45 hover:bg-brand-light-green/90 p-8 rounded-[2rem] flex flex-col justify-between hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 text-left border border-white/20">
                        <div className="space-y-4">
                            <span className="p-3 bg-white text-[#FF5A5F] rounded-2xl shadow-sm inline-block">
                                <ShieldAlert size={20} />
                            </span>
                            <h3 className="text-lg font-bold text-[#FF5A5F] font-serif">24/7 Emergency</h3>
                            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                                Submit emergency triage alerts and access immediate clinical support.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* TESTIMONIALS SECTION */}
            <section ref={doctorsRef} id="reviews-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-brand-cream-darker rounded-[3rem]">
                <div className="max-w-4xl mx-auto py-8">
                    <div className="text-center space-y-3 mb-12">
                        <h2 className="text-3xl sm:text-4xl font-bold font-serif text-brand-olive">
                            What Our Community Says
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 text-left">
                        {(reviews.length > 0 ? reviews : defaultReviews).slice(0, 3).map((rev, idx) => (
                            <div key={idx} className="bg-white p-7 rounded-[2rem] shadow-sm border border-slate-100 flex flex-col justify-between space-y-5">
                                <div className="space-y-3">
                                    {/* Stars */}
                                    <div className="flex items-center space-x-0.5 text-yellow-500">
                                        {Array.from({ length: rev.rating }).map((_, i) => (
                                            <Star key={i} size={15} fill="currentColor" className="text-yellow-500" />
                                        ))}
                                    </div>
                                    <p className="text-slate-600 text-xs sm:text-sm leading-relaxed italic">
                                        {rev.comment}
                                    </p>
                                </div>

                                {/* Reviewer Detail */}
                                <div className="flex items-center space-x-3 border-t border-slate-50 pt-4">
                                    <div className="w-9 h-9 rounded-full bg-brand-light-green text-brand-olive font-extrabold flex items-center justify-center text-xs">
                                        {rev.initials}
                                    </div>
                                    <div>
                                        <h5 className="text-xs font-bold text-brand-olive leading-tight">{rev.reviewer_name}</h5>
                                        <p className="text-[10px] text-slate-400 font-semibold leading-tight">{rev.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                    
                    <div className="text-center mt-10">
                        <button 
                            onClick={() => setCurrentTab('vets')} 
                            className="text-brand-olive font-bold text-sm underline hover:text-brand-olive-hover cursor-pointer"
                        >
                            Read All Reviews
                        </button>
                    </div>
                </div>
            </section>

            {/* THE PET JOURNAL (BLOGS) */}
            <section ref={blogsRef} id="blogs-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex justify-between items-end border-b border-brand-light-green/60 pb-5 mb-10 text-left">
                    <div className="space-y-2">
                        <h2 className="text-3xl sm:text-4xl font-bold font-serif text-brand-olive">
                            The Pet Journal
                        </h2>
                        <p className="text-slate-500 text-xs sm:text-sm">
                            Insights and tips from our professional veterinary team.
                        </p>
                    </div>
                    <button 
                        onClick={() => setCurrentTab('blogs')} 
                        className="text-brand-olive font-bold text-xs sm:text-sm hover:underline cursor-pointer flex items-center space-x-1 shrink-0"
                    >
                        <span>View All Articles</span>
                        <ChevronRight size={14} />
                    </button>
                </div>

                {/* Blog Cards Grid */}
                <div className="grid md:grid-cols-3 gap-8 text-left">
                    {(blogs.length > 0 ? blogs : defaultBlogs).slice(0, 3).map((blog) => (
                        <article key={blog.id} className="bg-white rounded-[2rem] overflow-hidden shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-all duration-300">
                            
                            {/* Card Image */}
                            <div className="h-52 w-full overflow-hidden bg-slate-100 relative">
                                <img 
                                    src={blog.image_path} 
                                    alt={blog.title} 
                                    className="w-full h-full object-cover hover:scale-105 transition-all duration-500" 
                                    onError={(e) => {
                                        if (blog.id === 1) e.target.src = "https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=400";
                                        else if (blog.id === 2) e.target.src = "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=400";
                                        else e.target.src = "https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&q=80&w=400";
                                    }}
                                />
                                
                                {/* Label category tag */}
                                <span className="absolute top-4 left-4 bg-brand-olive text-white text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-sm">
                                    {blog.category || 'General'}
                                </span>
                            </div>

                            {/* Card Body */}
                            <div className="p-7 space-y-4 flex-1 flex flex-col justify-between">
                                <div className="space-y-2">
                                    <h3 
                                        onClick={() => setSelectedBlog(blog)}
                                        className="text-lg font-bold text-brand-olive font-serif leading-snug hover:text-brand-olive-hover cursor-pointer line-clamp-2"
                                    >
                                        {blog.title}
                                    </h3>
                                    <p className="text-slate-500 text-xs sm:text-sm line-clamp-3 leading-relaxed">
                                        {blog.summary}
                                    </p>
                                </div>

                                <button 
                                    onClick={() => setSelectedBlog(blog)}
                                    className="text-brand-olive font-bold text-xs hover:underline flex items-center space-x-0.5 cursor-pointer pt-2"
                                >
                                    <span>Read More</span>
                                    <ChevronRight size={13} />
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            {/* CONTACT SECTION */}
            <section ref={contactRef} id="contact-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="grid md:grid-cols-12">
                        
                        {/* Info details col */}
                        <div className="md:col-span-5 bg-brand-olive p-8 sm:p-12 text-white flex flex-col justify-between text-left">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <h3 className="text-2xl sm:text-3xl font-bold font-serif">Get in Touch</h3>
                                    <p className="text-[#98B3A7] text-xs sm:text-sm">
                                        Have an inquiry regarding general checkups, boarding, or scheduling? Contact us.
                                    </p>
                                </div>
                                
                                <div className="space-y-4 pt-6 text-sm">
                                    <div className="flex items-center space-x-3 text-[#EAF1ED]">
                                        <MapPin size={18} className="text-accent-coral shrink-0" />
                                        <span>123 Medical Park Row, Metropolis</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-[#EAF1ED]">
                                        <Phone size={18} className="text-accent-coral shrink-0" />
                                        <span>(555) 019-2839 / emergency: (555) 019-911</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-[#EAF1ED]">
                                        <Mail size={18} className="text-accent-coral shrink-0" />
                                        <span>contact@petcarehub.com</span>
                                    </div>
                                    <div className="flex items-center space-x-3 text-[#EAF1ED]">
                                        <Clock size={18} className="text-accent-coral shrink-0" />
                                        <span>Mon - Fri: 9:00 AM - 5:00 PM &bull; ICU: 24/7</span>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 pt-8 border-t border-white/10 flex items-center space-x-2">
                                <span className="p-1 bg-[#264D3B] text-white rounded"><HeartPulse size={14} /></span>
                                <span className="font-bold text-xs uppercase tracking-wider font-serif">Pet Care Hub clinical office</span>
                            </div>
                        </div>

                        {/* Form col */}
                        <div className="md:col-span-7 p-8 sm:p-12 text-left">
                            <h3 className="text-xl font-bold text-brand-olive font-serif mb-6">Send us a Message</h3>
                            
                            {contactSuccess ? (
                                <div className="p-4.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 rounded-2xl flex items-center space-x-2.5">
                                    <CheckCircle2 size={20} className="text-emerald-600" />
                                    <span className="font-bold text-sm">Thank you! Your message has been sent successfully.</span>
                                </div>
                            ) : (
                                <form onSubmit={handleContactSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Name</label>
                                            <input
                                                type="text"
                                                required
                                                value={contactForm.name}
                                                onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                                                className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Your Email</label>
                                            <input
                                                type="email"
                                                required
                                                value={contactForm.email}
                                                onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                                                className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Phone Number</label>
                                        <input
                                            type="tel"
                                            value={contactForm.phone}
                                            onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Message Description</label>
                                        <textarea
                                            required
                                            rows="4"
                                            value={contactForm.message}
                                            onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                                            className="w-full px-4 py-3 bg-slate-50 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-olive/30 focus:border-brand-olive transition-all"
                                        ></textarea>
                                    </div>
                                    <button 
                                        type="submit" 
                                        className="w-full py-3.5 bg-brand-olive hover:bg-brand-olive-hover text-white font-semibold rounded-xl shadow-lg shadow-brand-olive/10 transition-all text-sm cursor-pointer"
                                    >
                                        Send Message
                                    </button>
                                </form>
                            )}
                        </div>

                    </div>
                </div>
            </section>

            {/* Selected Blog Details Drawer Modal */}
            {selectedBlog && currentTab !== 'blogs' && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => setSelectedBlog(null)}></div>
                    <div className="relative max-w-3xl w-full bg-white dark:bg-slate-900 rounded-[2.5rem] shadow-2xl p-6 sm:p-10 max-h-[85vh] overflow-y-auto z-50 border border-slate-200 dark:border-slate-800 text-left">
                        <button onClick={() => setSelectedBlog(null)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 rounded-lg bg-slate-100 dark:bg-slate-800 cursor-pointer">
                            ✕
                        </button>
                        <article className="space-y-6">
                            <div className="space-y-3">
                                <span className="text-xs font-extrabold text-brand-olive uppercase tracking-widest">{selectedBlog.category || 'Medical Article'}</span>
                                <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight font-serif text-brand-olive">{selectedBlog.title}</h1>
                                <p className="text-xs text-slate-400">Published on {selectedBlog.created_at} &bull; Author: {selectedBlog.author_name}</p>
                            </div>
                            
                            <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-100">
                                <img src={selectedBlog.image_path} alt={selectedBlog.title} className="w-full h-full object-cover" />
                            </div>

                            <div className="prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300 space-y-4 text-sm sm:text-base leading-relaxed">
                                <p>{selectedBlog.content}</p>
                                <p>Our medical procedures are designed to yield clean, precise diagnoses, ensuring your pet enjoys their healthies lifespan. Check with our clinic for specific vaccine recommendations or scheduling requests.</p>
                            </div>
                        </article>
                    </div>
                </div>
            )}

        </div>
    );
}
