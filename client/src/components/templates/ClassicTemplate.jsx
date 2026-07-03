import { Mail, Phone, MapPin, Globe } from "lucide-react";

const ClassicTemplate = ({ data = {}, accentColor = "#000" }) => {

    const personal = data?.personal_info || {};

    // ✅ SAFE DATE
    const formatDate = (dateStr) => {
        if (!dateStr || !dateStr.includes("-")) return "";
        const [year, month] = dateStr.split("-");
        return new Date(year, month - 1).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short"
        });
    };

    // ✅ FIX LOCATION
    const location =
        (personal.city || "") +
        (personal.country ? ", " + personal.country : "");

    return (
        <div className="max-w-4xl mx-auto p-8 bg-white text-gray-800 leading-relaxed">

            {/* Header */}
            <header className="text-center mb-8 pb-6 border-b-2" style={{ borderColor: accentColor }}>
                <h1 className="text-3xl font-bold mb-2" style={{ color: accentColor }}>
                    {personal.full_name || "Your Name"}
                </h1>

                <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600">

                    {personal.email && (
                        <div className="flex items-center gap-1">
                            <Mail className="size-4" />
                            <span>{personal.email}</span>
                        </div>
                    )}

                    {personal.phone && (
                        <div className="flex items-center gap-1">
                            <Phone className="size-4" />
                            <span>{personal.phone}</span>
                        </div>
                    )}

                    {location && (
                        <div className="flex items-center gap-1">
                            <MapPin className="size-4" />
                            <span>{location}</span>
                        </div>
                    )}

                   

                    {personal.website && (
                        <div className="flex items-center gap-1">
                            <Globe className="size-4" />
                            <a
                                href={personal.website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="break-all hover:underline"
                            >
                                {personal.website}
                            </a>
                        </div>
                    )}

                </div>
            </header>

            {/* Professional Summary */}
            {data?.professional_summary && (
                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-3" style={{ color: accentColor }}>
                        PROFESSIONAL SUMMARY
                    </h2>
                    <p className="text-gray-700 whitespace-pre-line">
                        {data.professional_summary}
                    </p>
                </section>
            )}

            {/* Experience */}
            {data?.experience?.length > 0 && (
                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-4" style={{ color: accentColor }}>
                        PROFESSIONAL EXPERIENCE
                    </h2>

                    <div className="space-y-4">
                        {data.experience.map((exp, index) => (
                            <div key={index} className="border-l-4 pl-4" style={{ borderColor: accentColor }}>
                                <div className="flex justify-between">
                                    <div>
                                        <h3 className="font-semibold">{exp.position || "Position"}</h3>
                                        <p className="text-gray-700">{exp.company || "Company"}</p>
                                    </div>

                                    <div className="text-sm text-gray-600">
                                        {formatDate(exp.start_date)} - {exp.is_current ? "Present" : formatDate(exp.end_date)}
                                    </div>
                                </div>

                                {exp.description && (
                                    <p className="text-gray-700 whitespace-pre-line mt-1">
                                        {exp.description}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Projects */}
            {data?.project?.length > 0 && (
                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-4" style={{ color: accentColor }}>
                        PROJECTS
                    </h2>

                    <ul className="space-y-3">
                        {data.project.map((proj, index) => (
                            <li key={index} className="border-l-4 pl-4" style={{ borderColor: accentColor }}>
                                <p className="font-semibold">{proj.name}</p>
                                <p className="text-gray-600 whitespace-pre-line">{proj.description}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {/* Education */}
            {data?.education?.length > 0 && (
                <section className="mb-6">
                    <h2 className="text-xl font-semibold mb-4" style={{ color: accentColor }}>
                        EDUCATION
                    </h2>

                    {data.education.map((edu, index) => (
                        <div key={index} className="flex justify-between mb-2">
                            <div>
                                <h3 className="font-semibold">
                                    {edu.degree} {edu.field && `in ${edu.field}`}
                                </h3>
                                <p>{edu.institution}</p>
                            </div>
                            <p className="text-sm text-gray-600">
                                {formatDate(edu.graduation_date)}
                            </p>
                        </div>
                    ))}
                </section>
            )}

            {/* Skills */}
            {data?.skills?.length > 0 && (
                <section>
                    <h2 className="text-xl font-semibold mb-4" style={{ color: accentColor }}>
                        CORE SKILLS
                    </h2>

                    <div className="flex flex-wrap gap-2">
                        {data.skills.map((skill, index) => (
                            <span key={index} className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                                {skill}
                            </span>
                        ))}
                    </div>
                </section>
            )}

        </div>
    );
};

export default ClassicTemplate;