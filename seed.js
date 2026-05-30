const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Venue = require('./models/Venue');
const Event = require('./models/Event');
const PermissionRequest = require('./models/PermissionRequest');
const Message = require('./models/Message');

// Load environment variables
dotenv.config();

const seedData = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('❌ MONGO_URI is not defined in your .env file!');
      process.exit(1);
    }

    console.log('⏳ Connecting to MongoDB Atlas...');
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected successfully!');

    // Clear existing database
    console.log('⏳ Clearing existing data...');
    await User.deleteMany({});
    await Venue.deleteMany({});
    await Event.deleteMany({});
    await PermissionRequest.deleteMany({});
    await Message.deleteMany({});
    console.log('✅ Database cleared!');

    // 1. Create Sample Users (Pre-verified for instant use!)
    console.log('⏳ Creating sample users (Password: password123)...');
    
    const professor = await User.create({
      name: 'Dr. Sarah Jenkins',
      email: 'prof@college.edu',
      password: 'password123',
      role: 'PROFESSOR',
      professorTitle: 'Dean',
      department: 'Computer Science',
      phone: '+15550199',
      isVerified: true,
    });

    const clubHead = await User.create({
      name: 'Alex Rivera',
      email: 'club@college.edu',
      password: 'password123',
      role: 'CLUB_HEAD',
      clubName: 'Google Developer Student Club',
      department: 'Information Technology',
      phone: '+15550177',
      isVerified: true,
    });

    const student = await User.create({
      name: 'Emma Watson',
      email: 'student@college.edu',
      password: 'password123',
      role: 'STUDENT',
      rollNumber: 'CS-2024-042',
      department: 'Computer Science',
      phone: '+15550122',
      isVerified: true,
    });

    console.log('✅ Users created successfully!');

    // 2. Create Sample Venues
    console.log('⏳ Creating sample venues...');
    
    const auditorium = await Venue.create({
      name: 'Main Auditorium',
      location: 'Admin Block, 1st Floor',
      capacity: 500,
      facilities: ['AC', 'Sound System', 'Projector', 'Stage', 'Microphones'],
      isAvailable: true,
      managedBy: professor._id,
    });

    const seminarHall = await Venue.create({
      name: 'Seminar Hall A',
      location: 'Science Building, 3rd Floor',
      capacity: 120,
      facilities: ['AC', 'Projector', 'Whiteboard', 'Microphone'],
      isAvailable: true,
      managedBy: professor._id,
    });

    const oat = await Venue.create({
      name: 'Open Air Theatre (OAT)',
      location: 'Campus South Grounds',
      capacity: 1200,
      facilities: ['Stage', 'Outdoor Lighting', 'High-Capacity Power'],
      isAvailable: true,
      managedBy: professor._id,
    });

    console.log('✅ Venues created successfully!');

    // 3. Create Sample Approved & Live Events
    console.log('⏳ Creating sample live events...');

    // TECHNICAL
    const hackathon = await Event.create({
      title: 'National Hackathon 2026',
      description: 'A 36-hour coding marathon where students from all over the country assemble to solve real-world problems. Great food, cool swags, and huge cash prizes await!',
      club: clubHead.clubName,
      clubHead: clubHead._id,
      venue: seminarHall._id,
      venueName: seminarHall.name,
      date: new Date('2026-06-15'),
      startTime: '09:00 AM',
      endTime: '09:00 PM',
      registrationFee: 150,
      maxParticipants: 100,
      category: 'Technical',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Coding', 'Hackathon', 'GDSC', 'Competition'],
      registeredStudents: [
        { student: student._id, paymentStatus: 'PAID' }
      ]
    });

    const robowars = await Event.create({
      title: 'RoboWars Arena Clash',
      description: 'Custom-built metal monsters clash in an enclosed steel arena. Watch high-speed spinners, pneumatics, and heavy wedges fight for mechanical supremacy!',
      club: 'Robotics & Automation Society',
      clubHead: clubHead._id,
      venue: oat._id,
      venueName: oat.name,
      date: new Date('2026-06-25'),
      startTime: '02:00 PM',
      endTime: '06:00 PM',
      registrationFee: 50,
      maxParticipants: 50,
      category: 'Technical',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Robotics', 'RoboWars', 'Engineering', 'Combat'],
      registeredStudents: []
    });

    // CULTURAL
    const culturalFest = await Event.create({
      title: 'Harmony Music & Art Fest',
      description: 'The biggest annual cultural gathering on campus. Enjoy live student band performances, art exhibitions, street food stalls, and a special guest DJ night!',
      club: 'Music & Fine Arts Society',
      clubHead: clubHead._id,
      venue: oat._id,
      venueName: oat.name,
      date: new Date('2026-06-20'),
      startTime: '04:00 PM',
      endTime: '10:00 PM',
      registrationFee: 0,
      maxParticipants: 800,
      category: 'Cultural',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Music', 'Art', 'DJ', 'Festival', 'Free'],
      registeredStudents: []
    });

    const streetPlay = await Event.create({
      title: 'Nukkad Natak Drama Competition',
      description: 'A powerful open-air street play competition focusing on social awareness, loaded with energetic chants, drums, and compelling dramatic performances.',
      club: 'Dramatics Club',
      clubHead: clubHead._id,
      venue: oat._id,
      venueName: oat.name,
      date: new Date('2026-06-18'),
      startTime: '03:00 PM',
      endTime: '05:30 PM',
      registrationFee: 0,
      maxParticipants: 150,
      category: 'Cultural',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Drama', 'NukkadNatak', 'Acting', 'SocialAwareness'],
      registeredStudents: []
    });

    // SPORTS
    const cricket = await Event.create({
      title: 'Inter-College T20 Cricket Cup',
      description: 'The annual T20 cricket tournament. Watch local college teams battle it out under the floodlights for the championship trophy!',
      club: 'College Sports Guild',
      clubHead: clubHead._id,
      venue: oat._id,
      venueName: oat.name,
      date: new Date('2026-06-22'),
      startTime: '09:00 AM',
      endTime: '05:00 PM',
      registrationFee: 200,
      maxParticipants: 32,
      category: 'Sports',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Cricket', 'T20', 'Sports', 'Championship'],
      registeredStudents: []
    });

    const chess = await Event.create({
      title: 'Annual Blitz Chess Arena',
      description: 'Fast-paced, rapid-fire chess games. 5-minute timers, Swiss system format. Test your mental processing speed under extreme time pressure!',
      club: 'College Chess Club',
      clubHead: clubHead._id,
      venue: seminarHall._id,
      venueName: seminarHall.name,
      date: new Date('2026-06-17'),
      startTime: '01:00 PM',
      endTime: '05:00 PM',
      registrationFee: 0,
      maxParticipants: 64,
      category: 'Sports',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Chess', 'Blitz', 'MindGames', 'Strategy'],
      registeredStudents: []
    });

    // LITERARY
    const debate = await Event.create({
      title: 'The Great Debate Championship',
      description: 'The ultimate clash of words and ideas. Articulate arguments on geopolitics, AI ethics, and educational reform in front of a live panel of judges.',
      club: 'Debating & Literary Society',
      clubHead: clubHead._id,
      venue: auditorium._id,
      venueName: auditorium.name,
      date: new Date('2026-06-28'),
      startTime: '10:00 AM',
      endTime: '02:00 PM',
      registrationFee: 0,
      maxParticipants: 40,
      category: 'Literary',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Debate', 'Speaking', 'Logic', 'Ideas'],
      registeredStudents: []
    });

    const poetry = await Event.create({
      title: 'Spill the Ink: Poetry Slam',
      description: 'An intimate evening of spoken word poetry, storytelling, and acoustic musical interludes. Bring your journals and let your raw emotions spill onto the mic.',
      club: 'Debating & Literary Society',
      clubHead: clubHead._id,
      venue: seminarHall._id,
      venueName: seminarHall.name,
      date: new Date('2026-06-14'),
      startTime: '05:00 PM',
      endTime: '07:30 PM',
      registrationFee: 0,
      maxParticipants: 50,
      category: 'Literary',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Poetry', 'SpokenWord', 'CreativeWriting', 'OpenMic'],
      registeredStudents: []
    });

    // WORKSHOP
    const figma = await Event.create({
      title: 'UI/UX & Figma Design Bootcamp',
      description: 'A comprehensive hands-on workshop guiding you from empty wireframes to interactive high-fidelity mobile and web prototypes. No prior design experience needed!',
      club: clubHead.clubName,
      clubHead: clubHead._id,
      venue: seminarHall._id,
      venueName: seminarHall.name,
      date: new Date('2026-06-29'),
      startTime: '10:00 AM',
      endTime: '04:00 PM',
      registrationFee: 0,
      maxParticipants: 120,
      category: 'Workshop',
      status: 'APPROVED',
      isPublished: true,
      tags: ['UIUX', 'Figma', 'ProductDesign', 'Bootcamp'],
      registeredStudents: []
    });

    const aws = await Event.create({
      title: 'Introduction to Cloud & AWS Deployments',
      description: 'Learn how to spin up EC2 instances, configure S3 buckets, write Serverless Lambda functions, and deploy full-stack applications in the cloud.',
      club: 'Cloud Computing Cell',
      clubHead: clubHead._id,
      venue: seminarHall._id,
      venueName: seminarHall.name,
      date: new Date('2026-07-05'),
      startTime: '10:00 AM',
      endTime: '03:00 PM',
      registrationFee: 0,
      maxParticipants: 100,
      category: 'Workshop',
      status: 'APPROVED',
      isPublished: true,
      tags: ['AWS', 'Cloud', 'DevOps', 'Serverless'],
      registeredStudents: []
    });

    // OTHER
    const alumni = await Event.create({
      title: 'Annual Alumni Networking Dinner',
      description: 'Welcome back our distinguished alumni! An elegant evening of panel talks, experience sharing, career networking, and a full-course formal buffet dinner.',
      club: 'College Alumni Cell',
      clubHead: clubHead._id,
      venue: auditorium._id,
      venueName: auditorium.name,
      date: new Date('2026-07-10'),
      startTime: '06:30 PM',
      endTime: '10:00 PM',
      registrationFee: 300,
      maxParticipants: 250,
      category: 'Other',
      status: 'APPROVED',
      isPublished: true,
      tags: ['Alumni', 'Networking', 'Dinner', 'Career'],
      registeredStudents: []
    });

    console.log('✅ Live events created successfully!');

    // 4. Create Sample Permission Requests
    console.log('⏳ Creating sample permission requests (for dashboards)...');

    // Request 1: Already Approved linked to Hackathon
    await PermissionRequest.create({
      requestedBy: clubHead._id,
      clubName: clubHead.clubName,
      eventTitle: hackathon.title,
      eventDescription: hackathon.description,
      requestedVenue: seminarHall._id,
      requestedDate: hackathon.date,
      startTime: hackathon.startTime,
      endTime: hackathon.endTime,
      estimatedAttendees: 100,
      registrationFee: 150,
      category: 'Technical',
      overallStatus: 'APPROVED',
      linkedEvent: hackathon._id,
      signatures: [
        {
          professor: professor._id,
          professorName: professor.name,
          professorTitle: professor.professorTitle,
          status: 'SIGNED',
          remarks: 'Approved. Looks like an exciting initiative for IT students.',
          signedAt: new Date(),
        }
      ],
      submittedAt: new Date(),
    });

    // Request 2: A PENDING request (so the Professor Dashboard has work to do!)
    await PermissionRequest.create({
      requestedBy: clubHead._id,
      clubName: clubHead.clubName,
      eventTitle: 'AI & Generative Deep Learning Workshop',
      eventDescription: 'A 2-day hands-on workshop designed to introduce students to PyTorch, LLMs, fine-tuning, and building retrieval-augmented generation (RAG) pipelines.',
      requestedVenue: seminarHall._id,
      requestedDate: new Date('2026-07-02'),
      startTime: '10:00 AM',
      endTime: '04:00 PM',
      estimatedAttendees: 80,
      registrationFee: 0,
      category: 'Technical',
      overallStatus: 'SUBMITTED',
      additionalRequirements: 'Required high-speed internet port and projector access.',
      signatures: [
        {
          professor: professor._id,
          professorName: professor.name,
          professorTitle: professor.professorTitle,
          status: 'PENDING',
          remarks: '',
          signedAt: null,
        }
      ],
      submittedAt: new Date(),
    });

    console.log('✅ Permission requests created successfully!');

    // 5. Create Sample Messages
    console.log('⏳ Creating sample messages...');

    await Message.create({
      sender: clubHead._id,
      receiver: professor._id,
      subject: 'Query on venue sound limits',
      content: 'Hello Dr. Jenkins, regarding the upcoming Music Fest, are there any specific sound constraints or decibel limits in OAT after 9 PM? Thank you.',
      messageType: 'QUERY',
      isRead: false,
    });

    await Message.create({
      sender: professor._id,
      receiver: clubHead._id,
      subject: 'Re: AI Workshop proposal',
      content: 'Hi Alex, I have received your workshop proposal. It looks excellent, but please ensure we have enough teaching assistants on the ground. I will sign the request shortly.',
      messageType: 'GENERAL',
      isRead: true,
      readAt: new Date(),
    });

    console.log('✅ Messages created successfully!');

    console.log('\n🎉 ==================================================');
    console.log('🏆  SUCCESS: DATABASE POPULATED WITH PREMIUM SEED DATA');
    console.log('--------------------------------------------------');
    console.log('Use the following pre-configured credentials to login:');
    console.log('🔑  STUDENT:   student@college.edu | password123');
    console.log('🔑  CLUB HEAD: club@college.edu    | password123');
    console.log('🔑  FACULTY:   prof@college.edu    | password123');
    console.log('==================================================\n');

    mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error(`❌ Error seeding database: ${err.message}`);
    mongoose.connection.close();
    process.exit(1);
  }
};

seedData();
