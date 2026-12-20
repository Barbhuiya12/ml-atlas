import { ModuleShell } from '../../components/ModuleShell';
import { lessonTabs } from './Lesson';
import { meta } from './meta';
import { Sandbox } from './Sandbox';

export default function ProbabilityGaussiansBayesModule() {
  return (
    <ModuleShell
      meta={meta}
      sandbox={<Sandbox />}
      intuitionTab={lessonTabs.intuition}
      mathTab={lessonTabs.math}
      lineageTab={lessonTabs.lineage}
      codeTab={lessonTabs.code}
    />
  );
}
