import { useRecruiterStore } from '../../store/recruiter'

export default function JobLivePreview() {
  const { job, updateJob } = useRecruiterStore()

  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <h3 className="font-medium">Job Post</h3>
        <div className="grid gap-3">
          <div>
            <label className="block text-sm font-medium">Title</label>
            <input value={job.title} onChange={(e)=>updateJob({title:e.target.value})} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium">Company</label>
              <input value={job.company} onChange={(e)=>updateJob({company:e.target.value})} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium">Location</label>
              <input value={job.location} onChange={(e)=>updateJob({location:e.target.value})} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
            </div>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium">Salary Range</label>
              <input value={job.salaryRange} onChange={(e)=>updateJob({salaryRange:e.target.value})} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
            </div>
            <div>
              <label className="block text-sm font-medium">Type</label>
              <select value={job.type} onChange={(e)=>updateJob({type: e.target.value as any})} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 bg-white">
                <option value="">Select</option>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium">Description</label>
            <textarea rows={6} value={job.description} onChange={(e)=>updateJob({description:e.target.value})} className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2" />
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="font-medium mb-3">Live Preview</h3>
        <div className="rounded-lg border border-slate-200 p-4 bg-slate-50 space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-semibold">{job.title || 'Job Title'}</div>
              <div className="text-sm text-slate-600">{job.company || 'Company'} • {job.location || 'Location'}</div>
            </div>
            <div className="text-xs rounded-full bg-slate-900 text-white px-2 py-1">{job.type || 'Type'}</div>
          </div>
          <div className="text-sm text-slate-700 whitespace-pre-wrap">{job.description || 'Job description will appear here as you type...'}</div>
          <div className="text-xs text-slate-500">{job.salaryRange || 'Salary range not specified'}</div>
        </div>
      </div>
    </div>
  )
}
