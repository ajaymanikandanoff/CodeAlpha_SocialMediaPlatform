import User from '../models/User.js';
import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Like from '../models/Like.js';
import Follower from '../models/Follower.js';
import Bookmark from '../models/Bookmark.js';
import Notification from '../models/Notification.js';
import { extractHashtags } from './serialize.js';

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);

const people = [
  {
    username: 'alex',
    email: 'demo@verve.app',
    password: 'Password123!',
    fullName: 'Alex Morgan',
    bio: 'Product designer building calm, useful things. Usually found with coffee and a notebook.',
    location: 'Lisbon, Portugal',
    website: 'alexmorgan.design',
    avatar: 'avatar-alex.jpg',
    cover: 'seed-city.jpg',
  },
  {
    username: 'mayac',
    email: 'maya@verve.app',
    password: 'Password123!',
    fullName: 'Maya Chen',
    bio: 'Designing calm software ✦ writing about craft, creativity and building in public.',
    location: 'Brooklyn, NY',
    website: 'mayachen.co',
    avatar: 'avatar-maya.jpg',
    cover: 'seed-architecture.jpg',
  },
  {
    username: 'theop',
    email: 'theo@verve.app',
    password: 'Password123!',
    fullName: 'Theo Park',
    bio: 'Indie maker. Shipping small products and sharing what I learn along the way.',
    location: 'Seoul, Korea',
    website: 'theopark.dev',
    avatar: 'avatar-theo.jpg',
    cover: 'seed-studio.jpg',
  },
  {
    username: 'irisn',
    email: 'iris@verve.app',
    password: 'Password123!',
    fullName: 'Iris Novak',
    bio: 'Writer, slow traveler, collector of small moments. Currently working on a book about attention.',
    location: 'Prague, Czechia',
    website: '',
    avatar: 'avatar-iris.jpg',
    cover: 'seed-forest.jpg',
  },
  {
    username: 'devp',
    email: 'dev@verve.app',
    password: 'Password123!',
    fullName: 'Dev Patel',
    bio: 'Photographer documenting light, architecture and the in-between.',
    location: 'Mumbai, India',
    website: 'devpatel.photo',
    avatar: 'avatar-dev.jpg',
    cover: 'seed-mountain.jpg',
  },
  {
    username: 'leaho',
    email: 'leah@verve.app',
    password: 'Password123!',
    fullName: 'Leah Osei',
    bio: 'Ceramicist. Making vessels that feel like they have always existed.',
    location: 'Accra, Ghana',
    website: '',
    avatar: 'avatar-leah.jpg',
    cover: 'seed-ceramics.jpg',
  },
  {
    username: 'jonasw',
    email: 'jonas@verve.app',
    password: 'Password123!',
    fullName: 'Jonas Weber',
    bio: 'Type nerd and graphic designer. I make letters behave.',
    location: 'Berlin, Germany',
    website: 'jonasweber.type',
    avatar: 'avatar-jonas.jpg',
    cover: 'seed-architecture.jpg',
  },
  {
    username: 'priyan',
    email: 'priya@verve.app',
    password: 'Password123!',
    fullName: 'Priya Nair',
    bio: 'Frontend engineer. Obsessed with accessible interfaces and very small animations.',
    location: 'Bangalore, India',
    website: 'priyanair.dev',
    avatar: 'avatar-priya.jpg',
    cover: 'seed-studio.jpg',
  },
  {
    username: 'samr',
    email: 'sam@verve.app',
    password: 'Password123!',
    fullName: 'Sam Rivera',
    bio: 'Musician and sound designer. Recording the city one field note at a time.',
    location: 'Mexico City, Mexico',
    website: '',
    avatar: 'avatar-sam.jpg',
    cover: 'seed-city.jpg',
  },
];

const postSeeds = [
  {
    author: 'mayac',
    caption: 'Spent the morning redesigning my studio ritual: no phone until the first sketch is done. It is strange how much quieter the day becomes. ☕️ #creativepractice #slowdesign',
    images: ['seed-desk.jpg'],
    likes: 342,
    hours: 2,
    comments: [
      { author: 'alex', body: 'The first sketch before the first scroll. I need to try this.' },
      { author: 'irisn', body: 'This is the permission I needed to hear today.' },
    ],
  },
  {
    author: 'devp',
    caption: 'The city looked like a composition waiting to happen. Sometimes you just have to stand still and let the light do the work. #streetphotography #light',
    images: ['seed-architecture.jpg', 'seed-city.jpg'],
    likes: 218,
    hours: 4,
    bookmarkedByAlex: true,
    comments: [
      { author: 'theop', body: 'That second frame is unreal.' },
      { author: 'leaho', body: 'The geometry! 😍' },
    ],
  },
  {
    author: 'irisn',
    caption: 'A quiet note on attention: the things we love are not stolen by big dramatic events. They are lost in the five-minute gaps we never notice. #writing #attention',
    images: [],
    likes: 509,
    hours: 7,
    comments: [
      { author: 'mayac', body: '“Lost in the five-minute gaps” — that line is going to stay with me.' },
      { author: 'alex', body: 'Beautifully put. Saving this one.' },
      { author: 'devp', body: 'Reading this twice.' },
    ],
  },
  {
    author: 'theop',
    caption: 'Shipped a tiny feature today: keyboard shortcuts for everything. No launch tweet, no dashboard, just a smoother Tuesday for the people already here. #buildinpublic #indiehacking',
    images: ['seed-studio.jpg', 'seed-desk.jpg', 'seed-team.jpg'],
    likes: 176,
    hours: 11,
    likedByAlex: true,
    comments: [
      { author: 'alex', body: 'Small improvements compound. Nice work.' },
    ],
  },
  {
    author: 'leaho',
    caption: 'New batch out of the kiln. Every piece has a slightly different way of catching the afternoon light. That is the part I can never plan. #ceramics #handmade',
    images: ['seed-ceramics.jpg'],
    likes: 287,
    hours: 18,
    bookmarkedByAlex: true,
    comments: [
      { author: 'irisn', body: 'These are gorgeous, Leah. The glazes! ' },
    ],
  },
  {
    author: 'mayac',
    caption: 'A visual reminder for the week: leave room for the unfinished. The best ideas rarely arrive polished. #design #creativity',
    images: ['seed-mountain.jpg', 'seed-forest.jpg'],
    likes: 401,
    hours: 26,
    likedByAlex: true,
    bookmarkedByAlex: true,
    comments: [
      { author: 'theop', body: 'Needed this. Thank you.' },
      { author: 'alex', body: 'Permission to leave things half-finished. Love it.' },
    ],
  },
  {
    author: 'theop',
    caption: 'Coffee, a clear backlog, and a rainy afternoon in Seoul. Sometimes the best productivity system is simply fewer tabs. #workspace #focus',
    images: ['seed-coffee.jpg'],
    likes: 133,
    hours: 35,
    comments: [],
  },
  {
    author: 'devp',
    caption: 'Golden hour from the rooftop. Fifteen minutes of impossibly warm light, then gone. #goldenhour #cityscape',
    images: ['seed-city.jpg'],
    likes: 612,
    hours: 48,
    comments: [
      { author: 'mayac', body: 'Absolutely stunning.' },
    ],
  },
  {
    author: 'irisn',
    caption: 'Reading week in the mountains. No agenda except a stack of books and one long walk each day. #slowtravel #reading',
    images: ['seed-forest.jpg'],
    likes: 254,
    hours: 62,
    comments: [],
  },
  {
    author: 'leaho',
    caption: 'The studio before the mess begins. There is something sacred about the first ten minutes. #makersgonnamake #studio',
    images: ['seed-studio.jpg'],
    likes: 98,
    hours: 80,
    comments: [],
  },
  {
    author: 'jonasw',
    caption: 'A small type study for a new identity project. The hardest part is always knowing when to stop adjusting the spacing. #design #typography #slowdesign',
    images: ['seed-architecture.jpg'],
    likes: 187,
    hours: 9,
    comments: [
      { author: 'mayac', body: 'The spacing is chef’s kiss.' },
    ],
  },
  {
    author: 'priyan',
    caption: 'Accessibility note for the week: focus states are not decoration. They are the difference between “I can use this” and “I cannot.” Design them with care. #frontend #accessibility #design',
    images: [],
    likes: 304,
    hours: 13,
    comments: [
      { author: 'theop', body: 'Louder for the people in the back.' },
    ],
  },
  {
    author: 'samr',
    caption: 'Field recording from this morning’s market: bicycle bells, a fruit seller’s laugh, and a bus that arrived exactly on time. Cities have their own rhythms. #music #creativity',
    images: ['seed-city.jpg'],
    likes: 221,
    hours: 21,
    comments: [],
  },
  {
    author: 'jonasw',
    caption: 'Sketches from a quiet Sunday. Trying to draw slower than my thoughts. #design #creativepractice',
    images: ['seed-desk.jpg', 'seed-coffee.jpg'],
    likes: 156,
    hours: 30,
    comments: [],
  },
];

export async function seedDemoData({ force = false } = {}) {
  const existing = await User.countDocuments();
  if (existing > 0 && !force) return { skipped: true };

  if (force) {
    await Promise.all([
      User.deleteMany({}), Post.deleteMany({}), Comment.deleteMany({}),
      Like.deleteMany({}), Follower.deleteMany({}), Bookmark.deleteMany({}),
      Notification.deleteMany({}),
    ]);
  }

  const users = {};
  for (const person of people) {
    users[person.username] = await User.create(person);
  }

  // Everyone follows Alex, and Alex follows a curated circle.
  const alex = users.alex;
  const circle = ['mayac', 'theop', 'irisn', 'devp'];
  for (const username of circle) {
    await Follower.create({ follower: alex._id, following: users[username]._id });
  }
  for (const username of ['mayac', 'theop', 'irisn', 'devp', 'leaho']) {
    await Follower.create({ follower: users[username]._id, following: alex._id });
  }
  await Follower.create({ follower: users.mayac._id, following: users.theop._id });
  await Follower.create({ follower: users.irisn._id, following: users.mayac._id });
  await Follower.create({ follower: users.theop._id, following: users.devp._id });
  await Follower.create({ follower: users.leaho._id, following: users.irisn._id });
  await Follower.create({ follower: users.jonasw._id, following: users.mayac._id });
  await Follower.create({ follower: users.priyan._id, following: users.theop._id });
  await Follower.create({ follower: users.samr._id, following: users.devp._id });
  await Follower.create({ follower: users.mayac._id, following: users.jonasw._id });
  await Follower.create({ follower: users.theop._id, following: users.priyan._id });
  await Follower.create({ follower: users.irisn._id, following: users.samr._id });

  for (const username of Object.keys(users)) {
    const user = users[username];
    user.followersCount = await Follower.countDocuments({ following: user._id });
    user.followingCount = await Follower.countDocuments({ follower: user._id });
    await user.save({ validateBeforeSave: false });
  }

  const createdPosts = [];
  for (const seed of postSeeds) {
    const author = users[seed.author];
    const createdAt = hoursAgo(seed.hours);
    const post = await Post.create({
      author: author._id,
      caption: seed.caption,
      images: seed.images,
      hashtags: extractHashtags(seed.caption),
      likesCount: seed.likes,
      createdAt,
      updatedAt: createdAt,
    });
    createdPosts.push(post);

    if (seed.likedByAlex && seed.author !== 'alex') {
      await Like.create({ user: alex._id, post: post._id });
    }
    if (seed.bookmarkedByAlex) {
      await Bookmark.create({ user: alex._id, post: post._id });
      post.bookmarksCount = 1;
    }

    for (const [index, commentSeed] of (seed.comments || []).entries()) {
      const comment = await Comment.create({
        post: post._id,
        author: users[commentSeed.author]._id,
        body: commentSeed.body,
        createdAt: new Date(createdAt.getTime() + (index + 1) * 12 * 60 * 1000),
        updatedAt: new Date(createdAt.getTime() + (index + 1) * 12 * 60 * 1000),
      });
      if (index === 0 && seed.comments.length > 1) {
        await Comment.create({
          post: post._id,
          author: author._id,
          parent: comment._id,
          body: 'Thank you — this made my day. ✨',
          createdAt: new Date(createdAt.getTime() + 40 * 60 * 1000),
        });
      }
    }
    post.commentsCount = await Comment.countDocuments({ post: post._id });
    await post.save({ validateBeforeSave: false });

    await User.updateOne({ _id: author._id }, { $inc: { postsCount: 1 } });

    // A handful of realistic notifications for the demo account.
    if (seed.author !== 'alex') {
      await Notification.create({
        recipient: alex._id,
        actor: author._id,
        type: 'like',
        post: post._id,
        read: seed.hours > 20,
        createdAt,
      });
    }
  }

  const maya = users.mayac;
  await Notification.create({
    recipient: alex._id,
    actor: maya._id,
    type: 'follow',
    read: false,
    createdAt: hoursAgo(1),
  });
  await Notification.create({
    recipient: alex._id,
    actor: users.irisn._id,
    type: 'comment',
    post: createdPosts[2]._id,
    read: false,
    createdAt: hoursAgo(3),
  });
  await Notification.create({
    recipient: alex._id,
    actor: users.devp._id,
    type: 'like',
    post: createdPosts[5]._id,
    read: true,
    createdAt: hoursAgo(14),
  });

  console.log(`Seeded ${Object.keys(users).length} users and ${createdPosts.length} posts.`);
  return { users: Object.keys(users), posts: createdPosts.length };
}
