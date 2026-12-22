
import { useState, useEffect } from 'react'
import { Star, GitFork, Handshake, BookOpen, RefreshCw } from 'lucide-react'

type GitHubRepo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
}

/** Shown when the GitHub API is unavailable. Counted on 22 December 2026. */
const FALLBACK_REPOS: GitHubRepo[] = [
  {
    id: 1229805967,
    name: "cv-builder",
    html_url: "https://github.com/TechImmigrants/cv-builder",
    description: "AI-powered CV builder for tech professionals. Paste a job description, get a tailored resume.",
    language: "TypeScript",
    stargazers_count: 18,
    forks_count: 14
  },
  {
    id: 504307173,
    name: "awesome-tech-immigration",
    html_url: "https://github.com/TechImmigrants/awesome-tech-immigration",
    description: "Curated resources for tech immigration — resumes, interview prep, visa guides, and job boards.",
    language: null,
    stargazers_count: 9,
    forks_count: 13
  },
  {
    id: 1121257199,
    name: "techimmigrants-landingpage",
    html_url: "https://github.com/TechImmigrants/techimmigrants-landingpage",
    description: "Tech Immigrants website — where tech careers cross borders.",
    language: "TypeScript",
    stargazers_count: 5,
    forks_count: 6
  },
  {
    id: 1242194891,
    name: "ti-helper-bot",
    html_url: "https://github.com/TechImmigrants/ti-helper-bot",
    description: "Telegram bot for Tech Immigrants community — join approval, moderation, analytics, and cross-platform publishing",
    language: "Python",
    stargazers_count: 4,
    forks_count: 2
  }
];

const CACHE_KEY = 'github_repos_cache';
const CACHE_TTL = 5 * 60 * 1000;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; 

const GithubSection = () => {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  useEffect(() => {
    const controller = new AbortController();
    
    const fetchData = async (retriesLeft = MAX_RETRIES) => {
      setLoading(true);
      setError(null);
      
      try {
        // Fix #1: Remove sort=stars from API call (not supported)
        const response = await fetch(
          "https://api.github.com/orgs/TechImmigrants/repos?per_page=100",
          { signal: controller.signal }
        );
        
        if (!response.ok) {
          throw new Error(`GitHub API error: ${response.status}`);
        }
        
        const data: GitHubRepo[] = await response.json();
        const top4Repos = data
          .sort((a, b) => b.stargazers_count - a.stargazers_count)
          .slice(0, 4);
        
        setRepos(top4Repos);

        localStorage.setItem(CACHE_KEY, JSON.stringify({
          data: top4Repos,
          timestamp: Date.now()
        }));
        
        setLoading(false);
        setRetryCount(0);
        
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          return;
        }
        
        if (retriesLeft > 0) {
          const delay = RETRY_DELAY * (MAX_RETRIES - retriesLeft + 1);
          setRetryCount(prev => prev + 1);
          await sleep(delay);
          return fetchData(retriesLeft - 1);
        }
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) {
          try {
            const { data } = JSON.parse(cached);
            if (data && data.length > 0) {
              setRepos(data);
              setError(null);
              setLoading(false);
              return;
            }
          } catch (parseError) {
            localStorage.removeItem(CACHE_KEY);
          }
        }
        setRepos(FALLBACK_REPOS);
        setError(err instanceof Error ? err.message : 'Failed to fetch repos');
        setLoading(false);
      }
    };

    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      try {
        const { data, timestamp } = JSON.parse(cached);
        if (Date.now() - timestamp < CACHE_TTL && data.length > 0) {
          setRepos(data);
          setLoading(false);
          return;
        }
      } catch (parseError) {
        localStorage.removeItem(CACHE_KEY);
      }
    }
    
    fetchData();
    return () => controller.abort();
  }, []); 

  const getLanguageColor = (language: string | null) => {
    const colors: Record<string, string> = {
      TypeScript: '#3178C6',
      JavaScript: '#F7DF1E',
      Python: '#3776AB',
      HTML: '#E34F26',
      CSS: '#1572B6',
      default: 'hsl(var(--muted))'
    };
    return colors[language || ''] || colors.default;
  };

  if (loading) {
    return (
      <section className="py-20 px-4 bg-background">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className="text-3xl md:text-5xl font-bold mb-4 text-foreground">با ما در گیت‌هاب بسازید</h2>
            <p className="text-muted-foreground">
              {retryCount > 0 ? `تلاش دوباره... (${retryCount}/${MAX_RETRIES})` : 'در حال بارگذاری پروژه‌ها...'}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (error && repos.length === 0) {
    return (
      <section className="py-20 px-4 bg-background">
        <div className="container mx-auto max-w-6xl text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-4 text-foreground">با ما در گیت‌هاب بسازید</h2>
          <p className="text-red-500 mb-4">پروژه‌ها بارگذاری نشدن.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-2 rounded-md"
          >
            <RefreshCw size={16} /> تلاش دوباره
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 px-4 bg-background">
      <div className="container mx-auto max-w-6xl">

        <div className="text-center mb-12">
          <h2 className="max-w-2xl mx-auto text-3xl md:text-5xl font-bold mb-4 text-foreground">
            با ما در گیت‌هاب بسازید
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            به برنامه‌نویس‌های جامعه ما بپیوندید که با هم ابزارهای رایگان و متن‌باز می‌سازن. هر مشارکتی، از کد تا مستندات، به بهتر شدن این پروژه‌ها کمک می‌کنه.
          </p>
        </div>

        <div className="bg-primary/5 border-s-4 border-primary rounded-e-lg p-6 mb-12">
          <p className="text-foreground/80 font-medium">
            <strong className="text-primary">تازه با متن‌باز آشنا شدید؟</strong> توی هر پروژه دنبال برچسب‌های <bdi>good first issue</bdi> یا <bdi>help wanted</bdi> بگردید تا کارهای مناسب شروع رو پیدا کنید.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {repos.map((repo) => (
            <div 
              key={repo.id} 
              className="bg-card border border-border rounded-lg p-6 hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <h3 className="text-xl font-bold mb-2">
                <a 
                  href={repo.html_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-primary hover:text-primary/80 transition-colors"
                >
                  {repo.name}
                </a>
              </h3>
              
              <p className="text-muted-foreground text-sm mb-4 line-clamp-2 leading-relaxed" dir="auto">
                {repo.description || 'توضیحی ثبت نشده'}
              </p>
              
              <div className="flex items-center justify-between mb-4">
                {repo.language && (
                  <div className="flex items-center gap-2">
                    <span 
                      className="inline-block w-3 h-3 rounded-full"
                      style={{ backgroundColor: getLanguageColor(repo.language) }}
                    />
                    <span className="text-sm font-medium text-foreground/70">
                      {repo.language}
                    </span>
                  </div>
                )}
                
                <div className="flex gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Star size={14} /> {repo.stargazers_count.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitFork size={14} /> {repo.forks_count.toLocaleString()}
                  </span>
                </div>
              </div>
              
              <a 
                href={`${repo.html_url}/issues`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full text-center bg-primary text-primary-foreground px-4 py-2 rounded-md text-sm font-semibold hover:bg-primary/90 transition-colors"
              >
                <Handshake size={16} /> مشارکت در پروژه
              </a>
            </div>
          ))}
        </div>

        <div className="text-center pt-8 border-t border-border">
          <a 
            href="https://github.com/TechImmigrants" 
            target="_blank" 
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-secondary text-secondary-foreground px-8 py-3 rounded-lg text-lg font-semibold hover:bg-secondary/90 transition-colors shadow-md"
          >
            <Star size={18} /> ما را در گیت‌هاب دنبال کنید
          </a>
          <p className="text-sm text-muted-foreground mt-4">
            <BookOpen size={14} className="inline mr-1" /> راهنمای کامل مشارکت توی فایل <code className="bg-muted/20 px-1 py-0.5 rounded text-md">CONTRIBUTING.md</code> هر پروژه هست
          </p>
        </div>
      </div>
    </section>
  )
}

export default GithubSection
