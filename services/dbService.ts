
import { User, Campaign, Application, AIEvaluation, UserRole, CampaignStatus, ApplicationStatus, FieldType, CalendarEvent, Task } from "../types";

class Database {
  private users: User[];
  private campaigns: Campaign[];
  private applications: Application[];
  private events: CalendarEvent[];
  private tasks: Task[];

  constructor() {
    this.users = this.sanitizeData(JSON.parse(localStorage.getItem('rf_users') || '[]'));
    this.campaigns = this.sanitizeData(JSON.parse(localStorage.getItem('rf_campaigns') || '[]'));
    this.applications = this.sanitizeData(JSON.parse(localStorage.getItem('rf_apps') || '[]'));
    this.events = JSON.parse(localStorage.getItem('rf_events') || '[]');
    this.tasks = JSON.parse(localStorage.getItem('rf_tasks') || '[]');

    if (this.users.length === 0) {
      this.initSeedData();
    } else {
      this.save();
    }
  }

  private sanitizeData<T>(data: T[]): T[] {
    const sanitizeValue = (val: any): any => {
      if (typeof val === 'string') {
        if (val.startsWith('blob:') || val.startsWith('file:') || val.trim() === '') {
          return undefined;
        }
        return val;
      }
      if (val && typeof val === 'object' && !Array.isArray(val)) {
        const cleaned: any = {};
        for (const key in val) {
          cleaned[key] = sanitizeValue(val[key]);
        }
        return cleaned;
      }
      if (Array.isArray(val)) {
        return val.map(sanitizeValue);
      }
      return val;
    };

    return data.map(item => sanitizeValue(item));
  }

  private initSeedData() {
    const recruiter: User = { 
      id: 'u1', email: 'recruiter@recruitflow.com', password: 'password', role: UserRole.RECRUITER, name: 'Sarah Miller', 
      companyName: 'Nexus Tech', department: 'Talent Acquisition'
    };
    const candidates: User[] = Array.from({ length: 5 }, (_, i) => ({
      id: `u-cand-${i}`, email: `candidate${i}@example.com`, password: 'password', role: UserRole.CANDIDATE, name: `Candidate ${i}`,
      profileData: { currentCompany: 'Tech Solutions Inc', skills: ['React', 'TypeScript'], resumeUrl: '' }
    }));

    this.users = [recruiter, ...candidates];
    this.campaigns = [{
      id: 'c1', recruiterId: 'u1', title: 'Senior Frontend Engineer', description: 'Lead high-impact UI developments.',
      requirements: [{ id: 'req1', text: 'React/TypeScript mastery', weight: 5 }],
      startDate: '2025-02-01', endDate: '2025-03-31', status: CampaignStatus.ACTIVE,
      styling: { primaryColor: '#4338ca', backgroundColor: '#f1f5f9', theme: 'modern', fontFamily: 'Inter' },
      formFields: [{ id: 'f1', type: FieldType.TEXT, label: 'Legal Name', required: true }]
    }];
    this.applications = candidates.map((c, i) => ({
      id: `app-${i}`, candidateId: c.id, campaignId: 'c1', status: ApplicationStatus.PENDING, createdAt: new Date().toISOString(), responses: {},
      resumeUrl: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf"
    }));
    this.save();
  }

  private save() {
    localStorage.setItem('rf_users', JSON.stringify(this.users));
    localStorage.setItem('rf_campaigns', JSON.stringify(this.campaigns));
    localStorage.setItem('rf_apps', JSON.stringify(this.applications));
    localStorage.setItem('rf_events', JSON.stringify(this.events));
    localStorage.setItem('rf_tasks', JSON.stringify(this.tasks));
  }

  async signup(email: string, name: string, role: UserRole, password?: string): Promise<User> {
    const newUser: User = { 
      id: `u-${Date.now()}`, 
      email, 
      name, 
      role, 
      password: password || 'password', // Default for now if not provided, but UI will provide
      companyName: role === UserRole.RECRUITER ? 'New Org' : undefined 
    };
    this.users.push(newUser);
    this.save();
    return Promise.resolve(newUser);
  }

  async login(email: string, password?: string): Promise<User | undefined> {
    const user = this.users.find(u => u.email === email);
    if (!user) return undefined;
    // Simple password check for mock
    if (password && user.password && user.password !== password) return undefined;
    return Promise.resolve(user);
  }

  async getUser(id: string): Promise<User | undefined> { 
    return Promise.resolve(this.users.find(u => u.id === id)); 
  }
  
  async updateUser(user: User): Promise<void> {
    const idx = this.users.findIndex(u => u.id === user.id);
    if (idx !== -1) { 
      this.users[idx] = { ...user }; 
      this.save(); 
    }
    return Promise.resolve();
  }

  async createCampaign(campaign: Campaign): Promise<void> {
    this.campaigns.push(campaign);
    await this.createEvent({
      id: `evt-start-${campaign.id}`, recruiterId: campaign.recruiterId, title: `START: ${campaign.title}`,
      date: campaign.startDate, time: '09:00 AM', type: 'campaign-start', campaignId: campaign.id
    });
    await this.createEvent({
      id: `evt-end-${campaign.id}`, recruiterId: campaign.recruiterId, title: `END: ${campaign.title}`,
      date: campaign.endDate, time: '11:59 PM', type: 'campaign-end', campaignId: campaign.id
    });
    this.save();
    return Promise.resolve();
  }

  async getCampaigns(recruiterId: string): Promise<Campaign[]> { 
    return Promise.resolve(this.campaigns.filter(c => c.recruiterId === recruiterId)); 
  }

  async getCampaign(id: string): Promise<Campaign | undefined> { 
    return Promise.resolve(this.campaigns.find(c => c.id === id)); 
  }

  async getAllActiveCampaigns(): Promise<Campaign[]> { 
    return Promise.resolve(this.campaigns.filter(c => c.status === CampaignStatus.ACTIVE)); 
  }

  async getApplications(campaignId: string): Promise<Application[]> { 
    return Promise.resolve(this.applications.filter(a => a.campaignId === campaignId)); 
  }

  async getAllApplications(): Promise<Application[]> { 
    return Promise.resolve(this.applications); 
  }

  async getCandidateApplications(candidateId: string): Promise<Application[]> { 
    return Promise.resolve(this.applications.filter(a => a.candidateId === candidateId)); 
  }
  
  async submitApplication(app: Application): Promise<void> { 
    this.applications.push(app); 
    this.save(); 
    return Promise.resolve();
  }

  async updateApplication(appId: string, updates: Partial<Application>): Promise<void> {
    const idx = this.applications.findIndex(a => a.id === appId);
    if (idx !== -1) {
      this.applications[idx] = { ...this.applications[idx], ...updates };
      this.save();
    }
    return Promise.resolve();
  }

  async updateApplicationEvaluation(appId: string, evaluation: AIEvaluation): Promise<void> {
    await this.updateApplication(appId, {
      status: ApplicationStatus.SCREENED,
      talent_score: evaluation.score,
      talent_status: evaluation.status,
      talent_summary: evaluation.summary,
      talent_report: evaluation.report,
      screened_at: new Date().toISOString()
    });
  }

  async getEvents(recruiterId: string): Promise<CalendarEvent[]> { 
    return Promise.resolve(this.events.filter(e => e.recruiterId === recruiterId)); 
  }

  async createEvent(event: CalendarEvent): Promise<CalendarEvent> { 
    this.events.push(event); 
    this.save(); 
    return Promise.resolve(event); 
  }

  async deleteEvent(id: string): Promise<void> { 
    this.events = this.events.filter(e => e.id !== id); 
    this.save(); 
    return Promise.resolve();
  }

  async getTasks(recruiterId: string): Promise<Task[]> { 
    return Promise.resolve(this.tasks.filter(t => t.recruiterId === recruiterId)); 
  }

  async createTask(task: Task): Promise<Task> { 
    this.tasks.push(task); 
    if (task.dueDate) {
      await this.createEvent({
        id: `evt-task-${task.id}`, recruiterId: task.recruiterId, title: `TASK: ${task.title}`,
        date: task.dueDate, time: '09:00 AM', type: 'meeting'
      });
    }
    this.save(); 
    return Promise.resolve(task); 
  }

  async toggleTask(id: string): Promise<void> {
    const idx = this.tasks.findIndex(t => t.id === id);
    if (idx !== -1) { 
      this.tasks[idx].completed = !this.tasks[idx].completed; 
      this.save(); 
    }
    return Promise.resolve();
  }

  async deleteTask(id: string): Promise<void> { 
    this.tasks = this.tasks.filter(t => t.id !== id); 
    this.save(); 
    return Promise.resolve();
  }
}

export const db = new Database();
