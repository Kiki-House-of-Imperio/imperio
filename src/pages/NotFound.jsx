import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageHero } from '../components/ui'
export default function NotFound() {
  const { t } = useTranslation()
  return (
    <>
      <PageHero eyebrow={t('notFound.eyebrow')} title={t('notFound.title')} lead={t('notFound.lead')} big={t('notFound.big')} />
      <div className="center" style={{ paddingBottom: 100, position: 'relative', zIndex: 1 }}><Link className="btn fill" to="/">{t('notFound.back')}</Link></div>
    </>
  )
}
