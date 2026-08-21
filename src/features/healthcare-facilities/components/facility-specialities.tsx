// import Link from 'next/link';

// import {
//   Stethoscope,
// } from 'lucide-react';

// import type {
//   HealthcareFacility,
// } from '../types/healthcare-facility';

// // ============================================================
// // COMPONENT
// // ============================================================

// export function FacilitySpecialities({
//   facility,
// }: {
//   facility: HealthcareFacility;
// }) {
//   const specialities =
//     facility.specialities ??
//     [];

//   return (
//     <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

//       <div className="border-b border-slate-100 px-5 py-4">

//         <div className="flex items-center justify-between">

//         <div className="flex items-center gap-3">

//           <Stethoscope
//             size={19}
//             className="text-blue-600"
//           />

//           <div>

//             <h2 className="font-semibold text-slate-900">
//               Specialities
//             </h2>

//             <p className="mt-0.5 text-xs text-slate-500">
//               Medical specialities available here.
//             </p>

//           </div>

//         </div>

//           <Link
//             href={`/healthcare/facilities/${facility.id}/specialities`}
//             className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
//           >
//             Manage
//           </Link>

//         </div>

//       </div>

//       <div className="p-5">

//         {specialities.length ===
//         0 ? (
//           <p className="text-sm text-slate-500">
//             No specialities added yet.
//           </p>
//         ) : (
//           <div className="flex flex-wrap gap-2">

//             {specialities.map(
//               (
//                 speciality,
//               ) => (
//                 <span
//                   key={
//                     speciality
//                   }
//                   className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700"
//                 >
//                   {
//                     speciality
//                   }
//                 </span>
//               ),
//             )}

//           </div>
//         )}

//       </div>

//     </section>
//   );
// }