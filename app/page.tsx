'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'

// Initialize Supabase
const supabaseUrl = 'https://temasvdlkrcastpvdk.supabase.co'
const supabaseAnonKey = 'sb_publishable_C8wyxldFaSJj4uPP-v4iA_FPxbA'
const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Auth functions
const signUp = async (email: string, password: string, username: string) => {
  try {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    })

    if (authError) throw authError

    if (authData.user) {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert([
          {
            id: authData.user.id,
            username: username,
            cluster: null,
            badges: [],
          },
        ])

      if (profileError) throw profileError
    }

    return { success: true, user: authData.user }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

const logIn = async (email: string, password: string) => {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    return { success: true, user: data.user }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

const logOut = async () => {
  try {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
    return { success: true }
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

const getCurrentUser = async () => {
  try {
    const { data, error } = await supabase.auth.getUser()
    if (error) throw error
    return data.user
  } catch (error) {
    return null
  }
}

const getUserProfile = async (userId: string) => {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', userId)
      .single()

    if (error) throw error
    return data
  } catch (error) {
    return null
  }
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>('landing')
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [userProfile, setUserProfile] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Auth form states
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')

  // Quiz states
  const [userTaste, setUserTaste] = useState<Record<string, string>>({})
  const [quizProgress, setQuizProgress] = useState(0)
  const [userCluster, setUserCluster] = useState<any>(null)
  const [userBadges, setUserBadges] = useState(['Taste Pioneer', 'Community Member'])
  const [savedPosts, setSavedPosts] = useState(new Set<string>())
  const [selectedCreator, setSelectedCreator] = useState<any>(null)
  const [likedPosts, setLikedPosts] = useState(new Set<string>())

  const tasteQuestions = [
    {
      category: 'humor',
      question: 'Your vibe with memes?',
      options: ['Dark & existential', 'Chaotic & random', 'Wholesome & indie', 'Niche & reference-heavy']
    },
    {
      category: 'music',
      question: "What's your sound?",
      options: ['Indie/Alternative', 'Hip-Hop/Rap', 'Hyperpop/Experimental', 'Mainstream Pop']
    },
    {
      category: 'fashion',
      question: 'Your style?',
      options: ['Thrifted & eclectic', 'Minimalist', 'Y2K/Nostalgic', 'Avant-garde']
    },
    {
      category: 'content',
      question: 'Content you consume?',
      options: ['Gaming & anime', 'Fitness & wellness', 'Fashion & beauty', 'Arts & creative']
    },
    {
      category: 'vibe',
      question: 'Overall energy?',
      options: ['Cozy & introspective', 'Hype & energetic', 'Intellectual & analytical', 'Romantic & aesthetic']
    }
  ]

  const calculateCluster = (taste: Record<string, string>) => {
    const clusters = [
      {
        id: 'grunge-artists',
        name: 'The Grunge Artistes',
        color: '#1a1a1a',
        accentColor: '#a78bfa',
        vibe: 'Dark academia meets indie creativity',
        keywords: ['dark', 'indie', 'thrifted', 'artistic', 'intellectual'],
        bgGradient: 'from-slate-900 via-purple-900 to-slate-900',
        imageTheme: 'dark'
      },
      {
        id: 'chaos-collective',
        name: 'Chaos Collective',
        color: '#0f0f0f',
        accentColor: '#ec4899',
        vibe: 'Unhinged, colorful, viral energy',
        keywords: ['chaotic', 'hyperpop', 'y2k', 'gaming', 'hype'],
        bgGradient: 'from-pink-500 via-purple-600 to-pink-500',
        imageTheme: 'neon'
      },
      {
        id: 'cultivated-edens',
        name: 'Cultivated Edens',
        color: '#1a1a1a',
        accentColor: '#10b981',
        vibe: 'Cottage core meets mindfulness',
        keywords: ['wholesome', 'indie', 'minimalist', 'wellness', 'cozy'],
        bgGradient: 'from-green-900 via-emerald-800 to-green-900',
        imageTheme: 'nature'
      },
      {
        id: 'tastemakers',
        name: 'Tastemakers',
        color: '#0f0f0f',
        accentColor: '#f97316',
        vibe: 'Elevated niche culture, cult classics',
        keywords: ['niche', 'hiphop', 'avantgarde', 'anime', 'romantic'],
        bgGradient: 'from-orange-900 via-red-800 to-orange-900',
        imageTheme: 'bold'
      }
    ]

    let bestCluster = clusters[0]
    let bestScore = 0

    clusters.forEach(cluster => {
      let score = 0
      const tasteString = Object.values(taste).join(' ').toLowerCase()
      
      cluster.keywords.forEach(keyword => {
        if (tasteString.includes(keyword.toLowerCase())) {
          score += 1
        }
      })

      if (score > bestScore) {
        bestScore = score
        bestCluster = cluster
      }
    })

    return bestCluster
  }

  const generateSampleCreators = () => {
    const names = ['nova', 'zephyr', 'eden', 'atlas', 'sage', 'raven', 'lunar', 'iris', 'echo', 'pixel', 'storm', 'grace', 'finn', 'onyx']
    const handles = names.map(n => `@${n}.${['void', 'grows', 'dreams', 'vibes', 'soul', 'mind', 'heart', 'space', 'core', 'wave', 'flow', 'glow'][Math.floor(Math.random() * 12)]}`)
    const avatars = ['✨', '🌪️', '🌿', '🎨', '🔮', '🖤', '🌙', '👁️', '🎭', '💫', '⚡', '🌸']
    
    const postTexts = [
      'tried making dark academia decor from thrift finds',
      'this hyperpop remix is UNHINGED (complimentary)',
      'morning matcha + journaling ritual setup',
      'just finished reading three books in one weekend',
      'vintage thrift haul that actually hits different',
      'new playlist dropped and its everything',
      'aesthetic corner update',
      'finally organized my bookshelf by vibe',
      'that new indie artist is everything i needed',
      'coffee shop sketching session',
      'late night creative thoughts hitting different',
      'organized my room and found my old camera',
      'listening to this album on repeat all week',
      'thrifted this jacket for $5 and im obsessed',
      'trying that new pasta trend everyone is doing',
      'bedroom makeover complete',
      'found my old journal and memories hit hard',
      'new fit just dropped',
      'that podcast episode changed my perspective',
      'coffee tastes better when made at home',
      'rearranged everything and feeling inspired',
      'this artist deserves way more recognition',
      'finally watched that movie everyone recommends',
      'homemade dumplings > takeout',
      'journal spread for this week is immaculate'
    ]
    
    const clusterOptions = ['The Grunge Artistes', 'Chaos Collective', 'Cultivated Edens', 'Tastemakers']
    const badgeOptions = [
      ['Aesthetic Guardian', 'Meme Scholar'],
      ['Chaos Catalyst', 'Trend Architect'],
      ['Wellness Whisperer', 'Aesthetic Guardian'],
      ['Tastemaker Elite', 'Niche Scholar']
    ]
    
    const creators = []
    for (let i = 0; i < 30; i++) {
      const cluster = clusterOptions[i % clusterOptions.length]
      creators.push({
        id: `${i}`,
        name: names[i % names.length],
        handle: handles[i],
        avatar: avatars[i % avatars.length],
        cluster: cluster,
        post: postTexts[i % postTexts.length],
        engagement: {
          likes: Math.floor(Math.random() * 10000) + 500,
          comments: Math.floor(Math.random() * 2000) + 50,
          saves: Math.floor(Math.random() * 1500) + 20
        },
        badges: badgeOptions[i % badgeOptions.length]
      })
    }
    return creators
  }

  const sampleCreators = generateSampleCreators()

  const getImageContent = (creatorId: string, theme: string) => {
    const patterns = {
      dark: ['🖼️', '📚', '🎨', '📖', '✏️', '🖌️', '📐', '🎭'],
      neon: ['🎮', '🎪', '🎡', '🎢', '🎰', '💿', '🎸', '🎹'],
      nature: ['🌿', '🌾', '🌻', '🍃', '☕', '📿', '🧘', '✨'],
      bold: ['🎬', '🎥', '📸', '🎞️', '🎭', '🖼️', '📺', '🎨']
    }

    const colors = {
      dark: ['bg-slate-800', 'bg-purple-900', 'bg-slate-900'],
      neon: ['bg-pink-500', 'bg-purple-500', 'bg-cyan-500'],
      nature: ['bg-green-600', 'bg-emerald-500', 'bg-teal-600'],
      bold: ['bg-orange-600', 'bg-red-600', 'bg-amber-600']
    }

    const creatorHash = creatorId.charCodeAt(0)
    const themePatterns = patterns[theme as keyof typeof patterns] || patterns.dark
    const themeColors = colors[theme as keyof typeof colors] || colors.dark
    
    return {
      pattern: themePatterns[creatorHash % themePatterns.length],
      color: themeColors[creatorHash % themeColors.length]
    }
  }

  // Check if user is logged in on mount
  useEffect(() => {
    const checkUser = async () => {
      try {
        setLoading(true)
        const user = await getCurrentUser()
        if (user) {
          setCurrentUser(user)
          const profile = await getUserProfile(user.id)
          setUserProfile(profile)
          if (profile?.cluster) {
            setScreen('feed')
          } else {
            setScreen('quiz')
          }
        } else {
          setScreen('landing')
        }
      } catch (err) {
        console.error('Error checking user:', err)
        setScreen('landing')
      } finally {
        setLoading(false)
      }
    }

    checkUser()
  }, [])

  // Fallback to landing if no user and not loading
  useEffect(() => {
    if (!loading && !currentUser && screen !== 'landing' && screen !== 'signup' && screen !== 'login') {
      setScreen('landing')
    }
  }, [loading, currentUser, screen])

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!email || !password || !username) {
      setError('Please fill in all fields')
      return
    }

    const result = await signUp(email, password, username)
    if (result.success) {
      setCurrentUser(result.user)
      setEmail('')
      setPassword('')
      setUsername('')
      setScreen('quiz')
    } else {
      setError(result.error || 'Sign up failed')
    }
  }

  const handleLogIn = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!email || !password) {
      setError('Please fill in all fields')
      return
    }

    const result = await logIn(email, password)
    if (result.success) {
      setCurrentUser(result.user)
      const profile = await getUserProfile(result.user?.id)
      setUserProfile(profile)
      setEmail('')
      setPassword('')
      if (profile?.cluster) {
        setScreen('feed')
      } else {
        setScreen('quiz')
      }
    } else {
      setError(result.error || 'Login failed')
    }
  }

  const handleLogOut = async () => {
    await logOut()
    setCurrentUser(null)
    setUserProfile(null)
    setEmail('')
    setPassword('')
    setScreen('landing')
  }

  const handleQuizAnswer = (answer: string) => {
    const currentQ = tasteQuestions[quizProgress]
    const newTaste = { ...userTaste, [currentQ.category]: answer }
    setUserTaste(newTaste)

    if (quizProgress < tasteQuestions.length - 1) {
      setQuizProgress(quizProgress + 1)
    } else {
      const cluster = calculateCluster(newTaste)
      setUserCluster(cluster)
      setScreen('feed')
    }
  }

  const toggleSavePost = (postId: string) => {
    const newSaved = new Set(savedPosts)
    if (newSaved.has(postId)) {
      newSaved.delete(postId)
    } else {
      newSaved.add(postId)
    }
    setSavedPosts(newSaved)
  }

  const toggleLike = (postId: string) => {
    const newLiked = new Set(likedPosts)
    if (newLiked.has(postId)) {
      newLiked.delete(postId)
    } else {
      newLiked.add(postId)
    }
    setLikedPosts(newLiked)
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌈</div>
          <h1 className="text-2xl font-bold">spectrum</h1>
          <p className="text-gray-400 mt-4">loading your vibe...</p>
        </div>
      </div>
    )
  }

  // LANDING SCREEN
  if (screen === 'landing') {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="max-w-sm w-full text-center">
          <div className="mb-8">
            <div className="text-6xl mb-4">🌈</div>
            <h1 className="text-4xl font-bold mb-2">spectrum</h1>
            <p className="text-gray-400 text-sm">find your people</p>
          </div>

          <p className="text-gray-300 mb-8 text-sm leading-relaxed">
            get matched with creators who actually get your vibe. no algorithm bullshit.
          </p>

          <button
            onClick={() => setScreen('signup')}
            className="w-full bg-white text-black py-3 rounded-lg font-semibold text-sm hover:bg-gray-200 transition mb-3"
          >
            sign up
          </button>

          <button
            onClick={() => setScreen('login')}
            className="w-full bg-gray-900 text-white py-3 rounded-lg font-semibold text-sm hover:bg-gray-800 transition border border-gray-700"
          >
            log in
          </button>

          <p className="text-xs text-gray-500 mt-4">it only takes 2 minutes</p>
        </div>
      </div>
    )
  }

  // SIGN UP SCREEN
  if (screen === 'signup') {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="max-w-sm w-full">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">create account</h1>
            <p className="text-gray-400 text-sm">join the vibe</p>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSignUp} className="space-y-4">
            <input
              type="text"
              placeholder="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 text-white px-4 py-3 rounded-lg focus:border-gray-600 focus:outline-none text-sm"
            />

            <input
              type="email"
              placeholder="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 text-white px-4 py-3 rounded-lg focus:border-gray-600 focus:outline-none text-sm"
            />

            <input
              type="password"
              placeholder="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 text-white px-4 py-3 rounded-lg focus:border-gray-600 focus:outline-none text-sm"
            />

            <button
              type="submit"
              className="w-full bg-white text-black py-3 rounded-lg font-semibold text-sm hover:bg-gray-200 transition"
            >
              sign up
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            already have an account?{' '}
            <button onClick={() => setScreen('login')} className="text-white hover:underline">
              log in
            </button>
          </p>
        </div>
      </div>
    )
  }

  // LOGIN SCREEN
  if (screen === 'login') {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="max-w-sm w-full">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold mb-2">log in</h1>
            <p className="text-gray-400 text-sm">welcome back</p>
          </div>

          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded-lg mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleLogIn} className="space-y-4">
            <input
              type="email"
              placeholder="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 text-white px-4 py-3 rounded-lg focus:border-gray-600 focus:outline-none text-sm"
            />

            <input
              type="password"
              placeholder="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-900 border border-gray-800 text-white px-4 py-3 rounded-lg focus:border-gray-600 focus:outline-none text-sm"
            />

            <button
              type="submit"
              className="w-full bg-white text-black py-3 rounded-lg font-semibold text-sm hover:bg-gray-200 transition"
            >
              log in
            </button>
          </form>

          <p className="text-center text-sm text-gray-400 mt-6">
            don't have an account?{' '}
            <button onClick={() => setScreen('signup')} className="text-white hover:underline">
              sign up
            </button>
          </p>
        </div>
      </div>
    )
  }

  // QUIZ SCREEN
  if (screen === 'quiz' && currentUser) {
    const currentQuestion = tasteQuestions[quizProgress]
    const progress = ((quizProgress + 1) / tasteQuestions.length) * 100
    
    return (
      <div className="min-h-screen bg-black text-white p-4 flex items-center justify-center">
        <div className="max-w-sm w-full">
          <div className="mb-8">
            <div className="w-full h-1 bg-gray-900 rounded-full overflow-hidden mb-2">
              <div
                className="h-full bg-white transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
            <p className="text-xs text-gray-500">{quizProgress + 1} of {tasteQuestions.length}</p>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-6">{currentQuestion.question}</h2>
            
            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuizAnswer(option)}
                  className="w-full text-left px-4 py-3 border border-gray-800 rounded-lg hover:border-white hover:bg-gray-950 transition text-sm font-medium"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // FEED SCREEN
  if (screen === 'feed' && userCluster) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="sticky top-0 z-50 bg-black/80 backdrop-blur border-b border-gray-900 py-4 px-4">
          <div className="max-w-2xl mx-auto flex justify-between items-center">
            <h1 className="font-bold text-lg">{userCluster.name}</h1>
            <button
              onClick={() => setScreen('profile')}
              className="text-2xl"
            >
              👤
            </button>
          </div>
          <p className="text-xs text-gray-500 max-w-2xl mx-auto mt-1">24K members • {userCluster.vibe}</p>
        </div>

        <div className="max-w-2xl mx-auto divide-y divide-gray-900 pb-20">
          {sampleCreators.map(creator => {
            const imageContent = getImageContent(creator.id, userCluster.imageTheme)
            return (
              <div key={creator.id} className="px-4 py-4 hover:bg-gray-950/50 transition border-b border-gray-900/50">
                <div
                  className="flex items-center gap-3 mb-4 cursor-pointer"
                  onClick={() => {
                    setSelectedCreator(creator)
                    setScreen('creatorProfile')
                  }}
                >
                  <div className="text-3xl">{creator.avatar}</div>
                  <div className="flex-1">
                    <div className="font-semibold text-sm">{creator.name}</div>
                    <div className="text-xs text-gray-500">{creator.handle} • {creator.cluster}</div>
                  </div>
                  <div className="text-xl">•••</div>
                </div>

                <p className="text-sm mb-4 leading-relaxed text-gray-100">{creator.post}</p>

                <div className={`${imageContent.color} rounded-lg aspect-square mb-4 flex items-center justify-center text-6xl shadow-lg transform hover:scale-105 transition`}>
                  {imageContent.pattern}
                </div>

                <div className="flex justify-between text-gray-500 text-xs mb-3">
                  <span>{creator.engagement.likes} likes</span>
                  <span>{creator.engagement.comments} comments</span>
                </div>

                <div className="flex justify-between text-gray-400">
                  <button
                    onClick={() => toggleLike(creator.id)}
                    className={`hover:text-white transition text-lg ${likedPosts.has(creator.id) ? 'text-red-500' : ''}`}
                  >
                    {likedPosts.has(creator.id) ? '❤️' : '🤍'}
                  </button>
                  <button className="hover:text-white transition text-lg">💬</button>
                  <button className="hover:text-white transition text-lg">✈️</button>
                  <button
                    onClick={() => toggleSavePost(creator.id)}
                    className={`hover:text-white transition text-lg ${savedPosts.has(creator.id) ? 'text-gray-100' : ''}`}
                  >
                    {savedPosts.has(creator.id) ? '📌' : '🔖'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  // PROFILE SCREEN
  if (screen === 'profile' && userCluster) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="max-w-2xl mx-auto p-4 pb-20">
          <button
            onClick={() => setScreen('feed')}
            className="mb-6 text-sm text-gray-400 hover:text-white"
          >
            ← back
          </button>

          <div className="mb-8">
            <div className="text-6xl mb-4">👤</div>
            <h2 className="text-3xl font-bold mb-2">you</h2>
            <p className="text-gray-400 text-sm mb-4">{userCluster.name}</p>
            <p className="text-xs text-gray-600 mb-6">{userCluster.vibe}</p>
          </div>

          <div className="mb-8">
            <h3 className="font-semibold text-sm mb-4">your badges</h3>
            <div className="space-y-2">
              {userBadges.map(badge => (
                <div key={badge} className="flex items-center gap-2 text-sm">
                  <span>🏆</span>
                  <span>{badge}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-gray-950 rounded-lg p-4 mb-8">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-lg font-bold">24K</div>
                <div className="text-xs text-gray-500">in your cluster</div>
              </div>
              <div>
                <div className="text-lg font-bold">2</div>
                <div className="text-xs text-gray-500">badges unlocked</div>
              </div>
              <div>
                <div className="text-lg font-bold">∞</div>
                <div className="text-xs text-gray-500">potential vibes</div>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogOut}
            className="w-full bg-red-900/20 text-red-400 hover:bg-red-900/40 py-3 rounded-lg font-semibold text-sm transition border border-red-700"
          >
            log out
          </button>
        </div>
      </div>
    )
  }

  // CREATOR PROFILE SCREEN
  if (screen === 'creatorProfile' && selectedCreator) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="max-w-2xl mx-auto p-4 pb-20">
          <button
            onClick={() => setScreen('feed')}
            className="mb-6 text-sm text-gray-400 hover:text-white"
          >
            ← back
          </button>

          <div className="mb-8">
            <div className="text-6xl mb-4">{selectedCreator.avatar}</div>
            <h2 className="text-2xl font-bold mb-1">{selectedCreator.name}</h2>
            <p className="text-gray-500 text-sm mb-4">{selectedCreator.handle}</p>
            <p className="text-xs bg-gray-950 px-3 py-2 rounded-full inline-block mb-6">{selectedCreator.cluster}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-950 rounded-lg p-4 text-center">
              <div className="font-bold text-lg">{(selectedCreator.engagement.likes / 1000).toFixed(1)}K</div>
              <div className="text-xs text-gray-500 mt-1">likes</div>
            </div>
            <div className="bg-gray-950 rounded-lg p-4 text-center">
              <div className="font-bold text-lg">{(selectedCreator.engagement.comments / 100).toFixed(0)}K</div>
              <div className="text-xs text-gray-500 mt-1">comments</div>
            </div>
            <div className="bg-gray-950 rounded-lg p-4 text-center">
              <div className="font-bold text-lg">{(selectedCreator.engagement.saves / 100).toFixed(0)}K</div>
              <div className="text-xs text-gray-500 mt-1">saved</div>
            </div>
          </div>

          {selectedCreator.badges.length > 0 && (
            <div className="mb-8">
              <h3 className="font-semibold text-sm mb-3">badges</h3>
              <div className="flex flex-wrap gap-2">
                {selectedCreator.badges.map(badge => (
                  <span key={badge} className="text-xs bg-gray-950 px-3 py-1.5 rounded-full">
                    🏆 {badge}
                  </span>
                ))}
              </div>
            </div>
          )}

          <button className="w-full bg-white text-black py-3 rounded-lg font-semibold text-sm hover:bg-gray-200 transition">
            follow
          </button>
        </div>
      </div>
    )
  }

  return null
}