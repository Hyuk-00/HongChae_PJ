import { NavLink } from 'react-router-dom'

/**
 * 메뉴 노드 하나를 그린다. (Composite 패턴)
 * - children이 있으면 묶음: 제목을 쓰고, 자식 노드를 같은 컴포넌트로 다시 그린다.
 * - children이 없으면 메뉴: 링크 하나를 그린다.
 * 그래서 그리는 쪽은 묶음인지 메뉴인지 신경 쓰지 않고 똑같이 <NavNode node={...} />로 부른다.
 */
function NavNode({ node }) {
  if (node.children) {
    return (
      <li className="nav-group">
        <span className="nav-group-title">{node.label}</span>
        <ul className="nav-group-list">
          {node.children.map((child) => (
            <NavNode key={child.to ?? child.label} node={child} />
          ))}
        </ul>
      </li>
    )
  }

  return (
    <li>
      <NavLink
        to={node.to}
        end={node.end}
        className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
      >
        <span className="nav-icon" aria-hidden="true">
          {node.icon}
        </span>
        {node.label}
      </NavLink>
    </li>
  )
}

/** 메뉴 트리 전체를 그린다. */
export default function NavTree({ nodes }) {
  return (
    <ul className="nav-tree">
      {nodes.map((node) => (
        <NavNode key={node.to ?? node.label} node={node} />
      ))}
    </ul>
  )
}
