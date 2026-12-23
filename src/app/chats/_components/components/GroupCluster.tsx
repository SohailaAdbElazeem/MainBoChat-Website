/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */

const LAYOUTS: Record<number, [number, number][]> = {
  1: [[21, 21]],
  2: [[0, 21], [42, 21]],
  3: [[0, 0], [42, 0], [21, 42]],
  4: [[0, 0], [42, 0], [0, 42], [42, 42]],
};

export default function GroupCluster({
  members,
  size,
  total = members.length,
}: {
  members: any[];
  size: number;
  total?: number;
}) {
  const count = Math.min(Math.max(total, 1), 4);

  const src = (i: number) => {
    const m = members[i];
    return (typeof m === 'string' ? m : m?.img || m?.image || m?.avatar) || '/imgs/user.png';
  };

  return (
    <div dir="ltr" className="relative shrink-0" style={{ width: size, height: size }}>
      {LAYOUTS[count].map(([left, top], i) => {
        const style = {
          left: `${left}%`,
          top: `${top}%`,
          width: '58%',
          height: '58%',
          zIndex: 4 - i,
        };

        // أكتر من 4: المربع الرابع فيه العدد
        if (i === 2 && total > 4) {
          return (
            <div
              key={i}
              className="absolute rounded-[40%] bg-[#DADADA] text-black font-semibold flex items-center justify-center"
              style={{ ...style, fontSize: size * 0.14 }}
            >
              {total}
            </div>
          );
        }

        return (
          <img
            key={i}
            src={src(total > 4 && i === 3 ? 2 : i)}
            alt=""
            className="absolute object-cover rounded-[40%]"
            style={style}
          />
        );
      })}

      <div
        className="absolute z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white rounded-[40%] flex items-center justify-center"
        style={{ width: size * 0.3, height: size * 0.3 }}
      >
        <img src="/imgs/Group.svg" alt="" style={{ width: '65%', height: '65%' }} />
      </div>
    </div>
  );
}