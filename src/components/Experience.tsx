'use client';
import { motion } from 'motion/react';
import { Briefcase, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { usePortfolio } from '@/components/PortfolioProvider';
import type { ExperienceItem } from '@/data/defaultPortfolio';

function ExperienceCard({ exp, isLast }: { exp: ExperienceItem; idx: number; isLast: boolean }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const renderContent = (isMobileTruncated = false) => (
    <>
      <div className="flex items-start justify-between flex-wrap gap-2 mb-3">
        <div className="pr-8">
          <h3 className="text-lg font-semibold text-[#c9d1d9]">{exp.role}</h3>
          <div className="flex items-center gap-2 text-[#8b949e] text-sm mt-1">
            <Briefcase size={14} />
            {exp.link ? (
              <a href={exp.link} target="_blank" rel="noopener noreferrer" className="hover:text-[#58a6ff] transition-colors flex items-center gap-1">
                {exp.company}
                <ExternalLink size={12} className="ml-0.5" />
              </a>
            ) : (
              <span>{exp.company}</span>
            )}
          </div>
        </div>
        <span className="text-xs font-mono text-[#8b949e] bg-[#21262d] px-3 py-1 rounded-full whitespace-nowrap">
          {exp.period}
        </span>
      </div>

      <ul className="space-y-2 mb-4">
        {(isMobileTruncated ? exp.points.slice(0, 1) : exp.points).map((point: string, pIdx: number) => (
          <li key={pIdx} className="text-sm text-[#8b949e] leading-relaxed flex gap-2">
            <span className="text-[#58a6ff] mt-1.5 flex-shrink-0">▹</span>
            <span>{point}</span>
          </li>
        ))}
      </ul>

      {isMobileTruncated && exp.points.length > 1 && (
        <button
          onClick={() => setIsModalOpen(true)}
          className="text-xs text-[#58a6ff] font-medium hover:underline mb-4"
        >
          Read more...
        </button>
      )}

      <div className={`flex flex-wrap gap-2 mb-4 ${isMobileTruncated && exp.points.length > 1 ? 'hidden' : 'flex'}`}>
        {exp.tech.map((t: string) => (
          <span
            key={t}
            className="text-xs px-2 py-1 rounded-md bg-[rgba(88,166,255,0.1)] text-[#58a6ff] border border-[rgba(88,166,255,0.2)]"
          >
            {t}
          </span>
        ))}
      </div>

      {exp.certificate && (
        <a
          href={exp.certificate}
          target="_blank"
          rel="noopener noreferrer"
          className={`items-center gap-2 text-xs font-mono text-[#58a6ff] hover:text-[#c9d1d9] transition-colors ${isMobileTruncated && exp.points.length > 1 ? 'hidden' : 'inline-flex'}`}
        >
          <ExternalLink size={14} />
          View Certificate
        </a>
      )}
    </>
  );

  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, scale: 0.95, filter: 'blur(10px)' },
        visible: {
          opacity: 1,
          scale: 1,
          filter: 'blur(0px)',
        },
      }}
      className="relative pl-10 pb-12 last:pb-0"
    >
      <div className="absolute left-0 top-1 w-[15px] h-[15px] rounded-full bg-[#0d1117] border-2 border-[#58a6ff] z-10" />
      {!isLast && <div className="timeline-line" />}

      <div className="glass-card p-6">
        <div className="hidden md:block">{renderContent(false)}</div>
        <div className="md:hidden">{renderContent(true)}</div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)}>
        {renderContent(false)}
      </Modal>
    </motion.div>
  );
}

export default function Experience() {
  const { data } = usePortfolio();
  const experiences = data.experiences;
  const sectionMeta = data.sections.find((s) => s.id === 'experience');

  return (
    <section id="experience" className="section px-6">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
        >
          <h2 className="text-sm font-mono text-[#58a6ff] tracking-widest uppercase mb-12">
            {sectionMeta?.title || 'Experience'}
          </h2>
        </motion.div>

        <motion.div
          className="relative"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '0px 0px -150px 0px' }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: { staggerChildren: 0.15 },
            },
          }}
        >
          {experiences.map((exp, idx) => (
            <ExperienceCard
              key={exp.id || idx}
              exp={exp}
              idx={idx}
              isLast={idx === experiences.length - 1}
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
