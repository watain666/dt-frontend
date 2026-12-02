import { useLocale } from '../../../i18n/useLocale'
import { translate } from '../../../i18n/translate'
import { useCallback, useMemo, useState } from 'react'
export const useProjectFilter = projects => {
  const locale = useLocale()
  const [selectedProject, setSelectedProject] = useState(() => {
    const saved = localStorage.getItem('selectedProject')
    return saved ? JSON.parse(saved) : null
  })
  const projectsWithDefault = useMemo(() => {
    const defaultProject = {
      id: 'default',
      name: translate('defaultProject'),
      description: translate('yourDefaultProjectWorkspace'),
      color: '#1976d2',
      icon: 'FolderOpen',
    }
    const hasDefault = projects.some(
      p => p.id === 'default' || p.name === 'Default Project',
    )
    return hasDefault ? projects : [defaultProject, ...projects]
  }, [projects, locale])
  const setSelectedProjectWithCache = useCallback(project => {
    const finalProject = project || null
    setSelectedProject(finalProject)
    localStorage.setItem('selectedProject', JSON.stringify(finalProject))
    const newUrl = new URL(window.location)
    if (finalProject && finalProject.id !== 'default') {
      newUrl.searchParams.set('project', encodeURIComponent(finalProject.id))
    } else {
      newUrl.searchParams.delete('project')
    }
    window.history.replaceState({}, '', newUrl)
  }, [])
  return {
    selectedProject:
      selectedProject?.id === 'default'
        ? projectsWithDefault.find(p => p.id === 'default')
        : selectedProject,
    projectsWithDefault,
    setSelectedProjectWithCache,
  }
}
