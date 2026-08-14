
const TableSkeleton = ({ rows = 6, columns = 7 }) => {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} className="ems-skeleton-row">
          {Array.from({ length: columns }).map((__, c) => (
            <td key={c}>
              <span className="ems-skeleton-bar" style={{ width: c === 0 ? '70%' : '85%' }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
};

export default TableSkeleton;
