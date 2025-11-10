from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Literal
import time
import os

try:
    from openai import OpenAI  # type: ignore
except Exception:  # SDK optional
    OpenAI = None  # type: ignore

try:
    from .app_key import APP_KEY as APP_KEY_FILE, MODEL as MODEL_FILE  # type: ignore
except Exception:
    APP_KEY_FILE, MODEL_FILE = "", "gpt-4o-mini"

app = FastAPI(title="TechBuild Mock Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class CritiqueRequest(BaseModel):
    summary: str = ""

class CritiqueItem(BaseModel):
    field: str
    message: str
    severity: Literal['Good', 'Needs Work', 'Critical']

# track applications
class Application(BaseModel):
    jobId: int
    seekerId: int
    ts: float

APPLICATIONS: List[Application] = []

 

 

# -----------------------------
# Mock Auth (in-memory)
# -----------------------------

class User(BaseModel):
    id: int
    role: Literal['seeker','recruiter']
    name: str
    email: str
    password: str
    companyId: int | None = None
    seekerId: int | None = None

USERS: List[User] = [
    User(id=1, role='seeker', name='Demo Candidate', email='seeker@demo.com', password='demo', companyId=None, seekerId=201),
    User(id=2, role='recruiter', name='Demo Recruiter', email='recruiter@demo.com', password='demo', companyId=1, seekerId=None),
]

class SignupRequest(BaseModel):
    role: Literal['seeker','recruiter']
    name: str
    email: str
    password: str
    companyId: int | None = None

class AuthUser(BaseModel):
    id: int
    role: Literal['seeker','recruiter']
    name: str
    email: str
    companyId: int | None = None
    seekerId: int | None = None

@app.post("/api/auth/signup", response_model=AuthUser)
def signup(req: SignupRequest):
    if any(u.email.lower() == req.email.lower() for u in USERS):
        # mimic 409 conflict by returning existing
        u = next(u for u in USERS if u.email.lower() == req.email.lower())
        return AuthUser(**u.model_dump())
    new_id = (max((u.id for u in USERS), default=0) + 1)
    u = User(id=new_id, role=req.role, name=req.name, email=req.email, password=req.password, companyId=req.companyId, seekerId=None)
    USERS.append(u)
    # also create JobSeeker if role=seeker
    if req.role == 'seeker':
        js_id = (max((s.id for s in JOB_SEEKERS), default=200) + 1)
        JOB_SEEKERS.append(JobSeeker(id=js_id, name=req.name, experienceYears=1, skills=["React"], resumeSummary="New candidate."))
        u.seekerId = js_id
    return AuthUser(**u.model_dump())

class LoginRequest(BaseModel):
    email: str
    password: str

@app.post("/api/auth/login", response_model=AuthUser | None)
def login(req: LoginRequest):
    u = next((u for u in USERS if u.email.lower() == req.email.lower() and u.password == req.password), None)
    return AuthUser(**u.model_dump()) if u else None

class CritiqueResponse(BaseModel):
    items: List[CritiqueItem]

def _critique_mock(summary: str) -> CritiqueResponse:
    time.sleep(5)
    items: List[CritiqueItem] = [
        CritiqueItem(field='Summary', message='Clear impact statements present.', severity='Good'),
        CritiqueItem(field='Summary', message='Consider quantifying achievements with metrics.', severity='Needs Work'),
        CritiqueItem(field='Summary', message='Avoid buzzwords without context.', severity='Needs Work'),
        CritiqueItem(field='Summary', message='Missing targeted keywords for your desired role.', severity='Critical'),
    ]
    if not summary or len(summary) < 40:
        items.append(CritiqueItem(field='Summary', message='Summary too short to assess seniority.', severity='Critical'))
    return CritiqueResponse(items=items)

def _get_openai_client():
    key = os.getenv("OPENAI_API_KEY") or APP_KEY_FILE
    if not key or OpenAI is None:
        return None, MODEL_FILE
    try:
        client = OpenAI(api_key=key)
        return client, MODEL_FILE
    except Exception:
        return None, MODEL_FILE

@app.post("/api/ai/critique", response_model=CritiqueResponse)
def critique_profile(req: CritiqueRequest):
    client, model = _get_openai_client()
    if not client:
        return _critique_mock(req.summary)
    try:
        # Ask for a compact JSON list of critique items
        system = (
            "You analyze candidate profile summaries and return structured critique. "
            "Output ONLY JSON with the schema: {\n  \"items\": [ {\n    \"field\": \"Summary\",\n    \"message\": string,\n    \"severity\": one of ['Good','Needs Work','Critical']\n  } ]\n}"
        )
        user = f"Profile Summary:\n{req.summary}\n\nReturn JSON now."
        resp = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user},
            ],
            temperature=0.2,
        )
        text = resp.choices[0].message.content or "{}"
        import json
        data = json.loads(text)
        items = [
            CritiqueItem(
                field=str(i.get("field", "Summary")),
                message=str(i.get("message", "")),
                severity=(i.get("severity", "Needs Work")),
            )
            for i in data.get("items", [])
        ]
        if not items:
            return _critique_mock(req.summary)
        return CritiqueResponse(items=items)
    except Exception:
        return _critique_mock(req.summary)

class GenerateJDRequest(BaseModel):
    title: str = Field(min_length=1)
    location: str = Field(min_length=1)

class GenerateJDResponse(BaseModel):
    content: str

@app.post("/api/ai/generate_jd", response_model=GenerateJDResponse)
def generate_jd(req: GenerateJDRequest):
    client, model = _get_openai_client()
    if not client:
        time.sleep(5)
        content = (
            f"About the role\n\n"
            f"We are hiring a {req.title} in {req.location}. You will build features end-to-end, "
            f"collaborate with product and design, and contribute to quality and reliability.\n\n"
            "Responsibilities\n"
            "- Own features across the stack\n"
            "- Write clean, testable code\n"
            "- Collaborate in reviews and planning\n\n"
            "Requirements\n"
            "- 3+ years in similar role\n"
            "- Strong fundamentals\n"
            "- Excellent communication"
        )
        return GenerateJDResponse(content=content)
    try:
        prompt = (
            "Write a concise, production-ready job description. Use sections: About the role, "
            "Responsibilities (3-5 bullets), Requirements (3-5 bullets). Keep it clear and professional.\n\n"
            f"Title: {req.title}\nLocation: {req.location}"
        )
        resp = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": "You write professional job descriptions."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.4,
        )
        content = resp.choices[0].message.content or ""
        if not content.strip():
            raise ValueError("empty")
        return GenerateJDResponse(content=content)
    except Exception:
        return GenerateJDResponse(content=(
            f"About the role\n\nWe are hiring a {req.title} in {req.location}. You will build features end-to-end.\n\n"
            "Responsibilities\n- Collaborate with product and design\n- Write clean, testable code\n- Participate in reviews and planning\n\n"
            "Requirements\n- 3+ years in similar role\n- Strong fundamentals\n- Excellent communication"
        ))

# -----------------------------
# Mock Data for Jobs ecosystem
# -----------------------------

class Company(BaseModel):
    id: int
    name: str
    logo: str | None = None
    industry: str
    location: str

class Job(BaseModel):
    id: int
    title: str
    companyId: int
    location: str
    tags: List[str] = []
    applicants: int = 0

class JobSeeker(BaseModel):
    id: int
    name: str
    experienceYears: int
    skills: List[str]
    resumeSummary: str

# seed a modest but believable dataset
COMPANIES: List[Company] = [
    Company(id=1, name="Nimbus Labs", logo=None, industry="Cloud", location="Bengaluru, IN"),
    Company(id=2, name="Vertex AI", logo=None, industry="AI/ML", location="Hyderabad, IN"),
    Company(id=3, name="OctaPay", logo=None, industry="FinTech", location="Pune, IN"),
    Company(id=4, name="FleetOps", logo=None, industry="Logistics", location="Chennai, IN"),
    Company(id=5, name="GreenGrid", logo=None, industry="Energy", location="Remote"),
    Company(id=6, name="NovaHealth", logo=None, industry="HealthTech", location="Mumbai, IN"),
    Company(id=7, name="QuantaBio", logo=None, industry="BioTech", location="Delhi, IN"),
    Company(id=8, name="SkyForge", logo=None, industry="DevTools", location="Remote"),
    Company(id=9, name="AeroLink", logo=None, industry="Aviation", location="Bengaluru, IN"),
    Company(id=10, name="AgriNext", logo=None, industry="AgriTech", location="Ahmedabad, IN"),
]

JOBS: List[Job] = [
    Job(id=101, title="Frontend Engineer (React)", companyId=1, location="Remote", tags=["React","TypeScript","Vite"], applicants=127),
    Job(id=102, title="Backend Engineer (FastAPI)", companyId=1, location="Bengaluru", tags=["Python","FastAPI","Postgres"], applicants=94),
    Job(id=103, title="ML Engineer", companyId=2, location="Hyderabad", tags=["PyTorch","LLM","MLOps"], applicants=212),
    Job(id=104, title="Mobile Engineer (Flutter)", companyId=3, location="Pune", tags=["Flutter","Dart"], applicants=76),
    Job(id=105, title="SRE / DevOps", companyId=4, location="Chennai", tags=["AWS","Terraform","K8s"], applicants=143),
    Job(id=106, title="Data Analyst", companyId=5, location="Remote", tags=["SQL","dbt","Tableau"], applicants=169),
    Job(id=107, title="Product Designer", companyId=6, location="Mumbai", tags=["Figma","UX","UI"], applicants=88),
    Job(id=108, title="QA Engineer", companyId=8, location="Remote", tags=["Cypress","Playwright","Jest"], applicants=64),
    Job(id=109, title="Data Engineer", companyId=5, location="Bengaluru", tags=["Spark","Airflow","Python"], applicants=132),
    Job(id=110, title="Security Engineer", companyId=1, location="Hyderabad", tags=["AppSec","OWASP","SAST"], applicants=51),
    Job(id=111, title="Platform Engineer", companyId=4, location="Chennai", tags=["K8s","Helm","ArgoCD"], applicants=75),
    Job(id=112, title="Growth Marketer", companyId=3, location="Pune", tags=["SEO","Paid Ads","Analytics"], applicants=98),
    Job(id=113, title="AI Researcher", companyId=2, location="Hyderabad", tags=["LLM","RAG","NLP"], applicants=57),
    Job(id=114, title="Solutions Architect", companyId=9, location="Bengaluru", tags=["Cloud","PreSales","Architecture"], applicants=46),
    Job(id=115, title="Hardware Engineer", companyId=9, location="Bengaluru", tags=["Embedded","C","FPGA"], applicants=39),
    Job(id=116, title="Customer Success Manager", companyId=6, location="Mumbai", tags=["CS","Onboarding","Retention"], applicants=84),
    Job(id=117, title="iOS Engineer", companyId=3, location="Pune", tags=["Swift","UIKit"], applicants=41),
    Job(id=118, title="Android Engineer", companyId=3, location="Pune", tags=["Kotlin","Compose"], applicants=52),
    Job(id=119, title="LLM Ops Engineer", companyId=8, location="Remote", tags=["LangChain","Vector DB","MLOps"], applicants=63),
    Job(id=120, title="Agri Data Scientist", companyId=10, location="Ahmedabad", tags=["Time Series","GIS","Python"], applicants=35),
]

JOB_SEEKERS: List[JobSeeker] = [
    JobSeeker(id=201, name="Aarav Kumar", experienceYears=3, skills=["React","TypeScript","Node"], resumeSummary="Frontend-focused engineer shipping performant interfaces with React and TS."),
    JobSeeker(id=202, name="Isha Verma", experienceYears=5, skills=["Python","FastAPI","Postgres"], resumeSummary="Backend engineer designing resilient services with FastAPI and SQL."),
    JobSeeker(id=203, name="Rohit Singh", experienceYears=2, skills=["LLM","PyTorch","LangChain"], resumeSummary="Early-career ML engineer building LLM prototypes and data pipelines."),
    JobSeeker(id=204, name="Sneha Nair", experienceYears=4, skills=["Flutter","Firebase"], resumeSummary="Mobile developer delivering polished Flutter apps with Firebase backend."),
    JobSeeker(id=205, name="Karan Mehta", experienceYears=6, skills=["AWS","Terraform","Kubernetes"], resumeSummary="SRE ensuring reliability using IaC and modern observability tooling."),
    JobSeeker(id=206, name="Divya Iyer", experienceYears=3, skills=["Cypress","Playwright","Jest"], resumeSummary="QA engineer focused on automation and CI stability."),
    JobSeeker(id=207, name="Mohit Bhat", experienceYears=7, skills=["K8s","Helm","ArgoCD"], resumeSummary="Platform engineer enabling fast, reliable delivery."),
    JobSeeker(id=208, name="Priya Sharma", experienceYears=4, skills=["Figma","UX","UI"], resumeSummary="Product designer crafting intuitive user experiences."),
    JobSeeker(id=209, name="Zoya Ahmed", experienceYears=5, skills=["Spark","Airflow","Python"], resumeSummary="Data engineer building robust pipelines and warehouses."),
    JobSeeker(id=210, name="Arjun Rao", experienceYears=2, skills=["Swift","UIKit"], resumeSummary="iOS engineer shipping polished user interfaces."),
    JobSeeker(id=211, name="Neha Gupta", experienceYears=3, skills=["Kotlin","Compose"], resumeSummary="Android engineer specializing in modern Compose UIs."),
    JobSeeker(id=212, name="Farhan Ali", experienceYears=6, skills=["AppSec","OWASP","SAST"], resumeSummary="Security engineer hardening applications and SDLC."),
    JobSeeker(id=213, name="Aditi Das", experienceYears=4, skills=["SEO","Paid Ads","Analytics"], resumeSummary="Growth marketer driving acquisition and retention."),
    JobSeeker(id=214, name="Rakesh Jain", experienceYears=5, skills=["Embedded","C","FPGA"], resumeSummary="Hardware engineer designing embedded systems."),
    JobSeeker(id=215, name="Harshita Sen", experienceYears=3, skills=["LangChain","Vector DB","MLOps"], resumeSummary="LLM ops engineer productionizing AI features."),
    JobSeeker(id=216, name="Vikram Desai", experienceYears=8, skills=["Cloud","PreSales","Architecture"], resumeSummary="Solutions architect guiding enterprise deployments."),
    JobSeeker(id=217, name="Meera Joshi", experienceYears=4, skills=["Time Series","GIS","Python"], resumeSummary="Data scientist applying ML to agri outcomes."),
    JobSeeker(id=218, name="Rahul N", experienceYears=1, skills=["React","Vite"], resumeSummary="Junior frontend dev eager to learn and ship."),
    JobSeeker(id=219, name="Sana Khan", experienceYears=2, skills=["SQL","dbt","Tableau"], resumeSummary="Analyst turning data into insights."),
    JobSeeker(id=220, name="Irfan Sheikh", experienceYears=5, skills=["Terraform","AWS","Kubernetes"], resumeSummary="DevOps engineer automating infra at scale."),
]

class StatsResponse(BaseModel):
    companies: int
    jobs: int
    job_seekers: int
    applications_last_30d: int

@app.get("/api/stats", response_model=StatsResponse)
def get_stats():
    # rough activity estimate from applicants counts
    applications_last_30d = sum(j.applicants for j in JOBS)
    return StatsResponse(
        companies=len(COMPANIES),
        jobs=len(JOBS),
        job_seekers=len(JOB_SEEKERS),
        applications_last_30d=applications_last_30d,
    )

@app.get("/api/companies", response_model=List[Company])
def list_companies():
    return COMPANIES

@app.get("/api/jobs", response_model=List[Job])
def list_jobs():
    return JOBS

@app.get("/api/job_seekers", response_model=List[JobSeeker])
def list_job_seekers():
    return JOB_SEEKERS

class ApplyRequest(BaseModel):
    jobId: int
    seekerId: int

class ApplyResponse(BaseModel):
    ok: bool
    applicants: int
    message: str | None = None

@app.post("/api/apply", response_model=ApplyResponse)
def apply_job(req: ApplyRequest):
    # eligibility: require at least 1 tag/skill overlap
    job = next((j for j in JOBS if j.id == req.jobId), None)
    seeker = next((s for s in JOB_SEEKERS if s.id == req.seekerId), None)
    if not job or not seeker:
        return ApplyResponse(ok=False, applicants=job.applicants if job else 0, message="Invalid job or candidate.")
    overlap = set(t.lower() for t in job.tags) & set(s.lower() for s in seeker.skills)
    if not overlap:
        return ApplyResponse(ok=False, applicants=job.applicants, message="Your profile currently lacks the required skills for this role.")
    job.applicants += 1
    APPLICATIONS.append(Application(jobId=job.id, seekerId=seeker.id, ts=time.time()))
    return ApplyResponse(ok=True, applicants=job.applicants, message="Application submitted successfully.")

@app.get("/api/applications", response_model=List[Application])
def list_applications(seekerId: int):
    return [a for a in APPLICATIONS if a.seekerId == seekerId]

# -----------------------------
# Recruiter: Create Job
# -----------------------------

class CreateJobRequest(BaseModel):
    title: str
    companyId: int | None = None
    companyName: str | None = None
    location: str
    tags: List[str] = []

class CreateJobResponse(BaseModel):
    id: int

@app.post("/api/jobs", response_model=CreateJobResponse)
def create_job(req: CreateJobRequest):
    # resolve company
    comp_id: int | None = req.companyId
    if comp_id is None:
        name = (req.companyName or "").strip()
        if name:
            existing = next((c for c in COMPANIES if c.name.lower() == name.lower()), None)
            if existing:
                comp_id = existing.id
            else:
                comp_id = (max((c.id for c in COMPANIES), default=0) + 1)
                # best-effort defaults
                COMPANIES.append(Company(id=comp_id, name=name, logo=None, industry="DevTools", location="Remote"))
        else:
            # fallback to first company if nothing provided
            comp_id = COMPANIES[0].id if COMPANIES else 1
            if not COMPANIES:
                COMPANIES.append(Company(id=comp_id, name="Acme", logo=None, industry="DevTools", location="Remote"))

    new_id = (max((j.id for j in JOBS), default=100) + 1)
    job = Job(id=new_id, title=req.title, companyId=comp_id, location=req.location, tags=req.tags, applicants=0)
    JOBS.append(job)
    return CreateJobResponse(id=new_id)

# -----------------------------
# Recruiter: Match Best Candidates
# -----------------------------

class MatchItem(BaseModel):
    seekerId: int
    name: str
    score: int
    reason: str

@app.get("/api/match_best", response_model=List[MatchItem])
def match_best(jobId: int, top: int = 5):
    job = next((j for j in JOBS if j.id == jobId), None)
    if not job:
        return []
    # simple heuristic: skill overlap + small bonus for experience
    def score(seeker: JobSeeker) -> int:
        overlap = len(set(s.lower() for s in seeker.skills) & set(t.lower() for t in job.tags))
        return min(100, overlap * 25 + min(20, seeker.experienceYears * 2))
    ranked = sorted(JOB_SEEKERS, key=lambda s: score(s), reverse=True)[:top]
    items: List[MatchItem] = []
    for s in ranked:
        ov = set(x.lower() for x in s.skills) & set(t.lower() for t in job.tags)
        items.append(MatchItem(
            seekerId=s.id, name=s.name, score=score(s),
            reason=f"Overlap on {', '.join(sorted(ov)) or 'general experience'}; {s.experienceYears}y exp."
        ))
    return items

# -----------------------------
# Candidate: AI Profile Suggestions
# -----------------------------

class WorkItem(BaseModel):
    role: str = ""
    description: str = ""

class ProfileSuggestRequest(BaseModel):
    headline: str = ""
    summary: str = ""
    skills: List[str] = []
    work: List[WorkItem] = []

class Suggestion(BaseModel):
    field: str
    message: str

class ProfileSuggestResponse(BaseModel):
    suggestions: List[Suggestion]
    score: int

def _suggestions_mock(payload: ProfileSuggestRequest) -> ProfileSuggestResponse:
    time.sleep(3)
    suggestions: List[Suggestion] = []
    score = 60
    if len(payload.headline.strip()) < 8:
        suggestions.append(Suggestion(field='headline', message='Make the headline more specific and impact-oriented.'))
        score -= 5
    if len(payload.summary.strip()) < 60:
        suggestions.append(Suggestion(field='summary', message='Expand your summary to include metrics and key achievements.'))
        score -= 10
    if len(payload.skills) < 5:
        suggestions.append(Suggestion(field='skills', message='Add more role-relevant skills (5-8 recommended).'))
        score -= 10
    if not any('lead' in (w.role.lower()+w.description.lower()) for w in payload.work):
        suggestions.append(Suggestion(field='work', message='Highlight ownership/leadership moments in work descriptions.'))
    score = max(0, min(100, score))
    if not suggestions:
        suggestions.append(Suggestion(field='summary', message='Looks solid. Consider tailoring to target roles for higher impact.'))
        score = 85
    return ProfileSuggestResponse(suggestions=suggestions, score=score)

@app.post("/api/ai/profile_suggestions", response_model=ProfileSuggestResponse)
def profile_suggestions(req: ProfileSuggestRequest):
    client, model = _get_openai_client()
    if not client:
        return _suggestions_mock(req)
    try:
        system = (
            "You provide concise, actionable suggestions to improve candidate profiles. "
            "Return ONLY JSON: {\n  \"suggestions\": [ { \"field\": string, \"message\": string } ],\n  \"score\": number\n}"
        )
        user = {
            "headline": req.headline,
            "summary": req.summary,
            "skills": req.skills,
            "work": [w.model_dump() for w in req.work],
        }
        resp = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": str(user)},
            ],
            temperature=0.2,
        )
        text = resp.choices[0].message.content or "{}"
        import json
        data = json.loads(text)
        suggestions = [Suggestion(field=str(i.get('field','summary')), message=str(i.get('message',''))) for i in data.get('suggestions', [])]
        score = int(data.get('score', 70))
        if not suggestions:
            return _suggestions_mock(req)
        return ProfileSuggestResponse(suggestions=suggestions, score=score)
    except Exception:
        return _suggestions_mock(req)
