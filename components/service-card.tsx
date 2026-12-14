import Link from "next/link";
import type { Service } from "@/lib/types";
import { formatDuration, formatPrice } from "@/lib/format";

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="card">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={service.image} alt={service.serviceName} loading="lazy" />
      <div className="card-body">
        <span className="badge">{service.category}</span>
        <h3>{service.serviceName}</h3>
        <p>{service.description.slice(0, 110)}
          {service.description.length > 110 ? "…" : ""}</p>
        <div className="meta">
          <span className="price">{formatPrice(service.price)}</span>
          <span className="dur">{formatDuration(service.duration)}</span>
        </div>
        <Link className="btn btn-plum btn-sm" href={`/services/${service._id}`}>
          View Details
        </Link>
      </div>
    </article>
  );
}