import React from "react";
import { handleFileChange } from "@/utils/images";
import { debounce } from "@/utils/misc";
import { FileSource, SetCrudInfo } from "@/types";

export type InputSetValue = (value: string) => void;

interface BaseInputProps {
  heading: string | null;
  placeholder: string;
  value: string;
  ref: React.RefObject<any>;
  err: string | null;
  inputType?: "input" | "textarea";
  setValue?: InputSetValue;
  disabled?: boolean,
}

export interface FileInputProps extends BaseInputProps {
  type: "file";
  setFile: React.Dispatch<React.SetStateAction<FileSource>>;
  setCrudInfo: SetCrudInfo;
  mimeType?: "video/*" | "image/*";
}

export interface NonFileInputProps extends BaseInputProps {
  type?: Exclude<"text" | "number" | "file" | "password" | "date", "file">;
  setFile?: never;
}

export type InputProps = (FileInputProps | NonFileInputProps) & React.InputHTMLAttributes<HTMLInputElement>;

export default function Input(props: InputProps) {
  const {
    heading,
    placeholder,
    value,
    ref,
    err,
    inputType = "input",
    disabled,
    setValue,
    type,
    ...rest
  } = props;

  const isFile = props.type === "file";
  const mimeType = isFile ? props.mimeType || "image/*" : undefined;
  const inputClass = `${disabled ? 'cursor-not-allowed' : ''} card w-full text-xs focus:outline-none placeholder:text-black mt-2 ${err ? "border-card-secondary" : ""
    } ${isFile ? "cursor-pointer text-transparent" : ""}`;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const val = e.target.value;
    if (isFile && "setFile" in props) {
      handleFileChange(e as React.ChangeEvent<HTMLInputElement>, props.setFile,props.setCrudInfo);
    } else if (setValue) {
      handleTextChange(val);
    }
  };

  const handleTextChange = debounce((val: string) => {
    if (type === "number") {
      if (parseInt(val) <= 0) {
        ref.current.value = value;
      }
      else {
        setValue!(val);
      }
    }
    else {
      setValue!(val);
    }
  }, 300);
  return (
    <div>
      {heading ? <p className="card-heading">{heading}</p> : null}
      <label className="relative cursor-pointer">
        {inputType === "textarea" ? (
          <textarea
            ref={ref}
            defaultValue={value || ""}
            className={inputClass}
            required
            placeholder={placeholder}
            onChange={handleChange}
          />
        ) : (
          <input
            ref={ref}
            {...rest}
            type={props.type || "number"}
            accept={isFile ? mimeType : undefined}
            defaultValue={!isFile ? value || "" : ""}
            className={`${inputClass} ${rest.className} ${rest.className ? (!rest.className.includes('mt') ? '' : 'mt-2') : 'mt-2'}`}
            required
            onChange={handleChange}
            disabled={disabled}
            placeholder={placeholder}
          />
        )}
        {isFile && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 p-4 text-xs">
            {value ? "dodano" : placeholder}
          </span>
        )}
      </label>
      {err && (
        <p className="font-[family-name:var(--font-agrandir)] mt-4 text-xs text-[#FF3131]">
          {err}
        </p>
      )}
    </div>
  );
}
