// import { useState, useEffect, useCallback } from "react";
// import { Link } from "react-router-dom";
// import { useDropzone } from "react-dropzone";
// import api from "../utils/api";
// import toast from "react-hot-toast";
// import { Upload, FileSpreadsheet, Trash2, Eye, Clock, HardDrive, Columns, CheckCircle, AlertCircle } from "lucide-react";
// import { motion, AnimatePresence } from "framer-motion";

// export default function Dashboard() {
//   const [datasets, setDatasets] = useState([]);
//   const [uploading, setUploading] = useState(false);
//   const [uploadProgress, setUploadProgress] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const fetchDatasets = async () => {
//     try {
//       const res = await api.get("/files");
//       setDatasets(res.data.datasets);
//     } catch (err) {
//       toast.error("Failed to load datasets");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => { fetchDatasets(); }, []);

//   const onDrop = useCallback(async (acceptedFiles) => {
//     for (const file of acceptedFiles) {
//       const maxSize = 20 * 1024 * 1024;
//       if (file.size > maxSize) { toast.error(`${file.name} exceeds 20MB limit`); continue; }
//       const validExts = [".csv", ".xlsx", ".xls", ".json", ".tsv"];
//       const ext = "." + file.name.split(".").pop().toLowerCase();
//       if (!validExts.includes(ext)) { toast.error(`${file.name}: Unsupported format`); continue; }

//       setUploading(true);
//       setUploadProgress({ fileName: file.name, status: "uploading" });
//       const formData = new FormData();
//       formData.append("file", file);
//       try {
//         const res = await api.post("/files/upload", formData, { headers: { "Content-Type": "multipart/form-data" } });
//         setUploadProgress({ fileName: file.name, status: "complete", validation: res.data.dataset.validation });
//         toast.success(`${file.name} uploaded successfully!`);
//         fetchDatasets();
//       } catch (err) {
//         setUploadProgress({ fileName: file.name, status: "error", error: err.response?.data?.error || "Upload failed" });
//         toast.error(err.response?.data?.error || "Upload failed");
//       } finally {
//         setUploading(false);
//         setTimeout(() => setUploadProgress(null), 4000);
//       }
//     }
//   }, []);

//   const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { "text/csv": [".csv"], "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"], "application/vnd.ms-excel": [".xls"], "application/json": [".json"] } });

//   const handleDelete = async (id, name) => {
//     if (!confirm(`Delete "${name}"?`)) return;
//     try {
//       await api.delete(`/files/${id}`);
//       toast.success("Dataset deleted");
//       fetchDatasets();
//     } catch (err) {
//       toast.error("Delete failed");
//     }
//   };

//   const formatSize = (bytes) => {
//     if (bytes < 1024) return bytes + " B";
//     if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
//     return (bytes / 1048576).toFixed(1) + " MB";
//   };

//   return (
//     <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
//       <div className="mb-8">
//         <h1 className="text-3xl font-bold text-white">Dashboard</h1>
//         <p className="text-surface-300 mt-1">Upload and analyze your datasets</p>
//       </div>

//       {/* Upload Zone */}
//       <div {...getRootProps()} className={`card cursor-pointer border-2 border-dashed transition-all duration-300 mb-8 ${isDragActive ? "border-brand-500 bg-brand-500/10" : "border-surface-300/20 hover:border-brand-500/50"}`}>
//         <input {...getInputProps()} />
//         <div className="flex flex-col items-center py-8">
//           <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 transition-all ${isDragActive ? "bg-brand-500/20" : "bg-surface-200/5"}`}>
//             {uploading ? <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-brand-500" /> : <Upload className={`w-8 h-8 ${isDragActive ? "text-brand-400" : "text-surface-300"}`} />}
//           </div>
//           <h3 className="text-lg font-semibold text-white mb-1">{isDragActive ? "Drop files here" : "Drag & drop files here"}</h3>
//           <p className="text-sm text-surface-300">or click to browse • CSV, Excel, JSON up to 20MB</p>
//         </div>
//       </div>

//       {/* Upload Status */}
//       <AnimatePresence>
//         {uploadProgress && (
//           <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className={`card mb-6 flex items-center gap-3 ${uploadProgress.status === "complete" ? "border-emerald-500/30" : uploadProgress.status === "error" ? "border-red-500/30" : "border-brand-500/30"}`}>
//             {uploadProgress.status === "uploading" && <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-brand-500" />}
//             {uploadProgress.status === "complete" && <CheckCircle className="w-5 h-5 text-emerald-400" />}
//             {uploadProgress.status === "error" && <AlertCircle className="w-5 h-5 text-red-400" />}
//             <div>
//               <p className="text-sm font-medium text-white">{uploadProgress.fileName}</p>
//               <p className="text-xs text-surface-300">{uploadProgress.status === "uploading" ? "Processing..." : uploadProgress.status === "complete" ? "Upload complete" : uploadProgress.error}</p>
//             </div>
//             {uploadProgress.validation?.issues?.length > 0 && (
//               <div className="ml-auto">{uploadProgress.validation.issues.map((issue, i) => <span key={i} className="badge-warning text-xs">{issue}</span>)}</div>
//             )}
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Datasets List */}
//       {loading ? (
//         <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-brand-500" /></div>
//       ) : datasets.length === 0 ? (
//         <div className="card text-center py-16">
//           <FileSpreadsheet className="w-16 h-16 text-surface-300/30 mx-auto mb-4" />
//           <h3 className="text-lg font-semibold text-surface-200">No datasets yet</h3>
//           <p className="text-surface-300 mt-1">Upload your first file to get started</p>
//         </div>
//       ) : (
//         <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
//           {datasets.map((ds) => (
//             <motion.div key={ds._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="card hover:border-brand-500/30 transition-all group">
//               <div className="flex items-start justify-between mb-4">
//                 <div className="flex items-center gap-3">
//                   <div className="w-10 h-10 bg-brand-600/20 rounded-xl flex items-center justify-center">
//                     <FileSpreadsheet className="w-5 h-5 text-brand-400" />
//                   </div>
//                   <div>
//                     <h3 className="font-semibold text-white text-sm truncate max-w-[180px]">{ds.originalName}</h3>
//                     <span className="badge-info">{ds.fileType.toUpperCase()}</span>
//                   </div>
//                 </div>
//                 <button onClick={() => handleDelete(ds._id, ds.originalName)} className="opacity-0 group-hover:opacity-100 transition-opacity text-surface-300 hover:text-red-400 p-1">
//                   <Trash2 className="w-4 h-4" />
//                 </button>
//               </div>
//               <div className="grid grid-cols-3 gap-2 text-xs text-surface-300 mb-4">
//                 <div className="flex items-center gap-1"><FileSpreadsheet className="w-3 h-3" />{ds.rowCount} rows</div>
//                 <div className="flex items-center gap-1"><Columns className="w-3 h-3" />{ds.columnCount} cols</div>
//                 <div className="flex items-center gap-1"><HardDrive className="w-3 h-3" />{formatSize(ds.fileSize)}</div>
//               </div>
//               <div className="flex items-center justify-between">
//                 <span className="text-xs text-surface-300 flex items-center gap-1"><Clock className="w-3 h-3" />{new Date(ds.createdAt).toLocaleDateString()}</span>
//                 <Link to={`/dataset/${ds._id}`} className="btn-primary text-xs py-1.5 px-3 flex items-center gap-1"><Eye className="w-3 h-3" />Analyze</Link>
//               </div>
//             </motion.div>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }



import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import api from "../utils/api";
import toast from "react-hot-toast";
import {
  Upload,
  FileSpreadsheet,
  Trash2,
  Eye,
  Clock,
  HardDrive,
  Columns,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const [datasets, setDatasets] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDatasets = async () => {
    try {
      const res = await api.get("/files");
      setDatasets(res.data.datasets || []);
    } catch (err) {
      toast.error("Failed to load datasets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDatasets();
  }, []);

  const onDrop = useCallback(async (acceptedFiles) => {
    for (const file of acceptedFiles) {
      const maxSize = 20 * 1024 * 1024;

      if (file.size > maxSize) {
        toast.error(`${file.name} exceeds 20MB limit`);
        continue;
      }

      const validExts = [".csv", ".xlsx", ".xls", ".json", ".tsv"];
      const ext = "." + file.name.split(".").pop().toLowerCase();

      if (!validExts.includes(ext)) {
        toast.error(`${file.name}: Unsupported format`);
        continue;
      }

      setUploading(true);
      setUploadProgress({ fileName: file.name, status: "uploading" });

      const formData = new FormData();
      formData.append("file", file);

      try {
        const res = await api.post("/files/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });

        setUploadProgress({
          fileName: file.name,
          status: "complete",
          validation: res.data?.dataset?.validation
        });

        toast.success(`${file.name} uploaded successfully!`);
        fetchDatasets();
      } catch (err) {
        setUploadProgress({
          fileName: file.name,
          status: "error",
          error: err.response?.data?.error || "Upload failed"
        });

        toast.error(err.response?.data?.error || "Upload failed");
      } finally {
        setUploading(false);
        setTimeout(() => setUploadProgress(null), 4000);
      }
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/csv": [".csv"],
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
      "application/vnd.ms-excel": [".xls"],
      "application/json": [".json"]
    }
  });

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;

    try {
      await api.delete(`/files/${id}`);
      toast.success("Dataset deleted");
      fetchDatasets();
    } catch {
      toast.error("Delete failed");
    }
  };

  const formatSize = (bytes) => {
    if (!bytes) return "0 B";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / 1048576).toFixed(1) + " MB";
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-white mb-6">Dashboard</h1>

      {/* Upload Zone */}
      <div
        {...getRootProps()}
        className={`card cursor-pointer border-2 border-dashed mb-8 ${
          isDragActive
            ? "border-brand-500 bg-brand-500/10"
            : "border-surface-300/20"
        }`}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center py-8">
          {uploading ? (
            <div className="animate-spin h-8 w-8 border-t-2 border-brand-500" />
          ) : (
            <Upload className="w-8 h-8 text-surface-300" />
          )}
          <p className="mt-2 text-surface-300">
            Drag & drop or click to upload
          </p>
        </div>
      </div>

      {/* Dataset List */}
      {loading ? (
        <div className="text-center">Loading...</div>
      ) : datasets.length === 0 ? (
        <div className="text-center text-surface-300">
          No datasets yet
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {datasets.map((ds) => (
            <motion.div key={ds._id} className="card">
              <div className="flex justify-between mb-3">
                <h3 className="text-white text-sm truncate">
                  {ds.originalName}
                </h3>
                <Trash2
                  className="cursor-pointer text-red-400"
                  onClick={() => handleDelete(ds._id, ds.originalName)}
                />
              </div>

              <div className="text-xs text-surface-300 mb-3">
                <div><FileSpreadsheet /> {ds.rowCount} rows</div>
                <div><Columns /> {ds.columnCount} cols</div>
                <div><HardDrive /> {formatSize(ds.fileSize)}</div>
              </div>

              <Link to={`/dataset/${ds._id}`}>
                <Eye /> Analyze
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}