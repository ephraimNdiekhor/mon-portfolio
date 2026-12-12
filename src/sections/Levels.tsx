import { internship, licence, master1, master2, sideQuests, skills } from '../content';
import { Chips, Level, ProjectCard } from '../components/ui';

export function Licence() {
  return (
    <Level lvl={1} side="right">
      <div className="card">
        <span className="tag">{licence.tag}</span>
        <h2>{licence.title}</h2>
        <span className="place">{licence.place}</span>
        <p className="body">{licence.body}</p>
        <div className="divided">
          <span className="sublabel" style={{ marginTop: 0 }}>{licence.itemsLabel}</span>
          <Chips items={licence.items} />
        </div>
      </div>
    </Level>
  );
}

export function Internship() {
  return (
    <Level lvl={2} side="left">
      <div className="card">
        <span className="tag">{internship.tag}</span>
        <h2>{internship.title}</h2>
        <span className="place">{internship.place}</span>
        <p className="body">{internship.body}</p>
        <div className="divided"><Chips items={internship.items} /></div>
      </div>
    </Level>
  );
}

function SchoolLevel({ lvl, side, data, minHeight }: {
  lvl: number; side: 'left' | 'right'; data: typeof master1 | typeof master2; minHeight?: string;
}) {
  return (
    <Level lvl={lvl} side={side} minHeight={minHeight}>
      <div className="card wide">
        <span className="tag">{data.tag}</span>
        <h2>{data.title}</h2>
        <span className="place">{data.place}</span>
        <span className="sublabel">{data.projectsLabel}</span>
        <div className="projects">{data.projects.map((p) => <ProjectCard key={p.title} p={p} />)}</div>
      </div>
    </Level>
  );
}

export const Master1 = () => <SchoolLevel lvl={3} side="right" data={master1} minHeight="130vh" />;
export const Master2 = () => <SchoolLevel lvl={4} side="left" data={master2} />;

export function Skills() {
  return (
    <Level lvl={5} side="right">
      <div className="card xwide">
        <span className="tag">INVENTAIRE</span>
        <h2>Compétences</h2>
        {skills.map((s) => (
          <div key={s.cat} className="skill-row">
            <span className="skill-cat">{s.cat}</span>
            <Chips items={s.items} filled />
          </div>
        ))}
      </div>
    </Level>
  );
}

export function SideQuests() {
  return (
    <Level lvl={6} side="left">
      <div className="card wide">
        <span className="tag">{sideQuests.tag}</span>
        <h2>{sideQuests.title}</h2>
        <div className="projects">{sideQuests.projects.map((p) => <ProjectCard key={p.title} p={p} />)}</div>
      </div>
    </Level>
  );
}
